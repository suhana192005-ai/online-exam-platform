from flask import Blueprint, request, jsonify, make_response
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models import Exam, Question, Result, User

# 🛠️ ADDED: Try to import UnlockedExam. 
# (Fails safely if you haven't added it to models.py yet)
try:
    from app.models import UnlockedExam
except ImportError:
    UnlockedExam = None

from sqlalchemy import func
from datetime import datetime

student_bp = Blueprint('student', __name__)

# --- 1. GET ALL AVAILABLE EXAMS ---
@student_bp.route('/exams', methods=['GET'])
@jwt_required()
def get_student_exams():
    try:
        current_user_id = int(get_jwt_identity())
        exams = Exam.query.all()
        output = []
        
        # Fetch all exams this user has paid for/unlocked
        unlocked_exam_ids = []
        if UnlockedExam:
            unlocks = UnlockedExam.query.filter_by(user_id=current_user_id).all()
            unlocked_exam_ids = [u.exam_id for u in unlocks]
        
        for e in exams:
            user_attempts = Result.query.filter_by(user_id=current_user_id, exam_id=e.id).count()
            max_attempts = getattr(e, 'attempts_allowed', 1) 
            
            # Hardcode the premium price to exactly 10 rupees for advanced exams
            is_advanced = "advanced" in e.title.lower() or "programming" in e.title.lower()
            price = 10 if is_advanced else 0
            
            is_unlocked = True if price == 0 else (e.id in unlocked_exam_ids)
            
            output.append({
                "id": e.id, 
                "title": e.title, 
                "duration": e.duration, 
                "question_count": len(e.questions),
                "attempts_allowed": max_attempts,
                "user_attempts": user_attempts,
                "price": price,              
                "is_unlocked": is_unlocked   
            })
            
        return jsonify(output), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --- 2. GET PERSONAL QUICK STATS ---
@student_bp.route('/my-stats', methods=['GET'])
@jwt_required()
def get_my_stats():
    try:
        current_user_id = int(get_jwt_identity())
        results = Result.query.filter_by(user_id=current_user_id).all()
        total_attempts = len(results)
        
        if total_attempts == 0:
            return jsonify({"attempts": 0, "avgScore": 0, "rank": "N/A"}), 200

        total_percentage = sum((r.score / r.total_questions) * 100 for r in results if r.total_questions > 0)
        avg_score = round(total_percentage / total_attempts, 1)

        all_stats = db.session.query(
            Result.user_id,
            func.avg((Result.score * 100.0) / Result.total_questions).label('avg_score')
        ).group_by(Result.user_id).order_by(db.desc('avg_score')).all()

        rank = "N/A"
        for index, stat in enumerate(all_stats):
            if stat.user_id == current_user_id:
                rank = index + 1
                break

        return jsonify({"attempts": total_attempts, "avgScore": avg_score, "rank": rank}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --- 3. GET SPECIFIC EXAM (WITH SECURE ATTEMPT CHECK 🛑) ---
@student_bp.route('/exam/<int:exam_id>', methods=['GET'])
@jwt_required()
def get_exam(exam_id):
    try:
        current_user_id = int(get_jwt_identity())
        exam = Exam.query.get_or_404(exam_id)
        
        # 🛑 SECURITY CHECK: Ensure they haven't exceeded attempts
        user_attempts = Result.query.filter_by(user_id=current_user_id, exam_id=exam_id).count()
        max_attempts = getattr(exam, 'attempts_allowed', 1)
        
        if user_attempts >= max_attempts:
            return jsonify({"error": "You have already reached the maximum attempts for this exam."}), 403
            
        # 🛑 SECURITY CHECK: Ensure premium exams are unlocked before viewing questions
        is_advanced = "advanced" in exam.title.lower() or "programming" in exam.title.lower()
        price = 10 if is_advanced else 0
        
        if price > 0:
            if not UnlockedExam or not UnlockedExam.query.filter_by(user_id=current_user_id, exam_id=exam_id).first():
                return jsonify({"error": "Payment required to access this exam."}), 402
        
        # Format the questions for the frontend
        questions_data = []
        for q in exam.questions:
            questions_data.append({
                "id": q.id,
                "text": q.text,
                "type": getattr(q, 'type', 'mcq'), 
                "option_a": q.option_a,
                "option_b": q.option_b,
                "option_c": q.option_c,
                "option_d": q.option_d
            })
            
        return jsonify({
            "id": exam.id,
            "title": exam.title,
            "duration": exam.duration,
            "questions": questions_data
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --- 4. SUBMIT EXAM ---
@student_bp.route('/exam/<int:exam_id>/submit', methods=['POST'])
@jwt_required()
def submit_exam(exam_id):
    current_user_id = int(get_jwt_identity())
    user_answers = request.json.get('answers', {})
    exam = Exam.query.get_or_404(exam_id)
    
    score = 0
    review_data = [] 
    
    for q in exam.questions:
        user_ans = str(user_answers.get(str(q.id), "")).strip()
        correct_ans = str(q.correct_option).strip()
        is_correct = (user_ans.lower() == correct_ans.lower()) if getattr(q, 'type', 'mcq') == 'short_answer' else (user_ans == correct_ans)
        if is_correct: score += 1

        review_data.append({
            "questionText": q.text,
            "userAnswer": user_ans,
            "correctAnswer": q.correct_option,
            "isCorrect": is_correct
        })

    new_result = Result(
        user_id=current_user_id, 
        exam_id=exam_id, 
        score=score, 
        total_questions=len(exam.questions),
        date_taken=datetime.utcnow()
    )
    
    try:
        db.session.add(new_result)
        db.session.commit()
        return jsonify({"score": score, "total": len(exam.questions), "results": review_data}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to save result"}), 500


# --- 5. GET MY RESULTS ---
@student_bp.route('/my-results', methods=['GET'])
@jwt_required()
def get_my_results():
    try:
        current_user_id = int(get_jwt_identity())
        results = db.session.query(Result, Exam).join(
            Exam, Result.exam_id == Exam.id
        ).filter(Result.user_id == current_user_id).order_by(Result.date_taken.desc()).all()
        
        output = []
        for res, exam in results:
            # Calculate the rank for this specific exam
            better_students = Result.query.filter(
                Result.exam_id == res.exam_id, 
                Result.score > res.score
            ).count()
            
            rank = better_students + 1
            percentage = round((res.score / res.total_questions) * 100, 1) if res.total_questions > 0 else 0
            
            # 🛠️ DEBUG TERMINAL OUTPUT to verify rank is working
            print(f"DEBUG DATA -> Exam: {exam.title} | Score: {res.score} | Rank: {rank}")

            output.append({
                "exam_title": exam.title,
                "date": res.date_taken.strftime("%Y-%m-%d %H:%M"),
                "score": res.score,
                "total": res.total_questions,
                "percentage": percentage,
                "rank": rank  # Sent to frontend
            })
            
        # 🚀 PREVENT BROWSER CACHING TO FORCE NEW DATA LOAD
        response = jsonify(output)
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        
        return response, 200
    except Exception as e:
        print(f"DEBUG ERROR: {e}")
        return jsonify({"error": str(e)}), 500


# --- 6. UPDATE PASSWORD ---
@student_bp.route('/update-password', methods=['POST'])
@jwt_required()
def update_password():
    try:
        data = request.get_json()
        student_id = int(get_jwt_identity()) 
        user = User.query.get(student_id)

        if not user:
            print(f"DEBUG: User ID {student_id} not found in DB!")
            return jsonify({"message": "User not found"}), 404

        current_password = str(data.get('current_password', ''))
        new_password = str(data.get('new_password', ''))

        # ROBUST PASSWORD CHECK
        is_valid = False
        
        try:
            if hasattr(user, 'check_password') and user.check_password(current_password):
                is_valid = True
        except Exception as e:
            print(f"DEBUG: Hash check failed/crashed: {e}")

        if not is_valid:
            stored_pwd = getattr(user, 'password', getattr(user, 'password_hash', ''))
            if str(stored_pwd) == current_password:
                is_valid = True

        if not is_valid:
            stored_pwd = getattr(user, 'password', getattr(user, 'password_hash', ''))
            print(f"DEBUG: Password mismatch! DB has: '{stored_pwd}', User typed: '{current_password}'")
            return jsonify({"message": "Current password incorrect"}), 400

        # Set new password safely
        try:
            if hasattr(user, 'set_password'):
                user.set_password(new_password)
            else:
                from werkzeug.security import generate_password_hash
                user.password = generate_password_hash(new_password)
        except Exception as e:
            print(f"DEBUG: Error setting new password: {e}")
            return jsonify({"error": "Failed to set new password"}), 500

        db.session.commit()
        print("DEBUG: Password updated successfully!")
        return jsonify({"message": "Password updated successfully"}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"DEBUG: Server Crash in update_password: {e}")
        return jsonify({"error": str(e)}), 500
    
    
# --- 7. LEADERBOARD ---
@student_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def get_leaderboard():
    try:
        leaderboard_data = db.session.query(
            User.username,
            func.avg((Result.score * 100.0) / Result.total_questions).label('avg_score')
        ).join(Result, User.id == Result.user_id)\
         .group_by(User.id)\
         .order_by(db.desc('avg_score'))\
         .limit(10).all()

        output = []
        for item in leaderboard_data:
            output.append({
                "username": item.username,
                "avg_score": round(item.avg_score, 1) if item.avg_score else 0
            })

        return jsonify(output), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --- 8. MOCK PAYMENT GATEWAY (UNLOCK EXAM) 💳 ---
@student_bp.route('/unlock-exam/<int:exam_id>', methods=['POST'])
@jwt_required()
def mock_payment_gateway(exam_id):
    try:
        current_user_id = int(get_jwt_identity())
        
        if not UnlockedExam:
            return jsonify({"error": "Payment system unavailable. Please contact Admin."}), 500
            
        existing = UnlockedExam.query.filter_by(user_id=current_user_id, exam_id=exam_id).first()
        if existing:
            return jsonify({"message": "Exam is already unlocked."}), 200
            
        new_unlock = UnlockedExam(user_id=current_user_id, exam_id=exam_id)
        db.session.add(new_unlock)
        db.session.commit()
        
        return jsonify({"message": "Payment Successful! Exam unlocked."}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500