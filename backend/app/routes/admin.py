from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db

# 🛠️ Try to import UnlockedExam alongside the others
try:
    from app.models import Exam, Question, User, Result, SystemSetting, UnlockedExam
except ImportError:
    from app.models import Exam, Question, User, Result, SystemSetting
    UnlockedExam = None

admin_bp = Blueprint('admin', __name__)

# --- 1. GET ALL STUDENTS (🛠️ UPDATED FOR FEE STATUS) ---
@admin_bp.route('/students', methods=['GET'])
@jwt_required()
def get_students():
    try:
        students = User.query.filter_by(role='student').all()
        output = []
        
        for s in students:
            # Query all results for this specific student and join with Exam to get the title
            results = db.session.query(Result, Exam).join(Exam, Result.exam_id == Exam.id).filter(Result.user_id == s.id).all()
            
            total_exams = len(results)
            cgpa = "N/A"
            highest_subject = "N/A"
            highest_score = None
            lowest_subject = "N/A"
            lowest_score = None
            
            if total_exams > 0:
                total_percentage = 0
                
                for res, exam in results:
                    # Calculate the percentage for this specific exam
                    pct = (res.score / res.total_questions) * 100 if res.total_questions > 0 else 0
                    total_percentage += pct
                    
                    # Determine Highest Score
                    if highest_score is None or pct > highest_score:
                        highest_score = round(pct, 1)
                        highest_subject = exam.title
                        
                    # Determine Lowest Score
                    if lowest_score is None or pct < lowest_score:
                        lowest_score = round(pct, 1)
                        lowest_subject = exam.title
                
                # Calculate Cumulative GPA (Average Percentage)
                cgpa = round(total_percentage / total_exams, 1)

            # 🛠️ CHECK IF STUDENT HAS PAID FOR ANY PREMIUM EXAM
            has_paid = False
            if UnlockedExam:
                has_paid = UnlockedExam.query.filter_by(user_id=s.id).first() is not None

            output.append({
                "id": s.id,
                "username": s.username,
                "email": s.email,
                "role": s.role,
                "is_active": getattr(s, 'is_active', True),
                "total_exams": total_exams,
                "cgpa": cgpa,
                "highest_subject": highest_subject,
                "highest_score": highest_score,
                "lowest_subject": lowest_subject,
                "lowest_score": lowest_score,
                "fee_status": "PAID" if has_paid else "UNPAID" # 🛠️ Dynamic Status
            })
            
        return jsonify(output), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 2. DELETE A STUDENT (Fixed Duplicate) ---
@admin_bp.route('/students/<int:student_id>', methods=['DELETE'])
@jwt_required()
def delete_student_account(student_id): 
    try:
        student = User.query.get(student_id)
        if not student:
            return jsonify({"message": "Student not found"}), 404
        
        # Cascade delete results associated with this student
        Result.query.filter_by(user_id=student_id).delete()
        
        db.session.delete(student)
        db.session.commit()
        return jsonify({"message": "Student deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# --- 3. CREATE EXAM ---
@admin_bp.route('/create-exam', methods=['POST'])
@jwt_required()
def create_exam():
    try:
        current_user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Safely capture the custom price set by the admin (defaults to 0.0)
        exam_price = float(data.get('price', 0.0))
        
        new_exam = Exam(
            title=data['title'], 
            duration=int(data['duration']),
            attempts_allowed=int(data.get('attempts_allowed', 1)),
            created_by=current_user_id,
            price=exam_price  
        )
        db.session.add(new_exam)
        db.session.flush() 

        for q in data['questions']:
            question = Question(
                exam_id=new_exam.id,
                type=q.get('type', 'mcq'),
                text=q['text'],
                option_a=q.get('option_a'),
                option_b=q.get('option_b'),
                option_c=q.get('option_c'),
                option_d=q.get('option_d'),
                correct_option=q['correct_option']
            )
            db.session.add(question)
        
        db.session.commit()
        return jsonify({"message": "Exam created successfully!"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    
# --- 4. GET ALL EXAMS ---
@admin_bp.route('/exams', methods=['GET'])
@jwt_required()
def get_admin_exams():
    try:
        exams = Exam.query.all()
        output = []
        for exam in exams:
            q_count = len(exam.questions)
            output.append({
                "id": exam.id,
                "title": exam.title,
                "duration": exam.duration,
                "attempts_allowed": getattr(exam, 'attempts_allowed', 1),
                "question_count": q_count
            })
        return jsonify(output), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# --- 5. GET EXAM STATISTICS ---
@admin_bp.route('/exam/<int:exam_id>/stats', methods=['GET'])
@jwt_required()
def get_exam_stats(exam_id):
    exam = Exam.query.get_or_404(exam_id)
    results = db.session.query(Result, User).join(User, Result.user_id == User.id).filter(Result.exam_id == exam_id).all()
    
    student_list = []
    total_score = 0
    pass_count = 0
    
    for res, user in results:
        percentage = (res.score / res.total_questions) * 100 if res.total_questions > 0 else 0
        if percentage >= 40: pass_count += 1
        total_score += percentage
        
        student_list.append({
            "student_name": user.username,
            "score": res.score,
            "total": res.total_questions,
            "percentage": round(percentage, 1)
        })

    avg_score = round(total_score / len(results), 1) if results else 0

    return jsonify({
        "exam_title": exam.title,
        "total_attempts": len(results),
        "average_score": avg_score,
        "pass_count": pass_count,
        "student_results": student_list
    }), 200

# --- 6. DELETE EXAM ---
@admin_bp.route('/exam/<int:exam_id>', methods=['DELETE'])
@jwt_required()
def delete_exam(exam_id):
    try:
        exam = Exam.query.get(exam_id)
        if not exam:
            return jsonify({"message": "Exam not found"}), 404
            
        db.session.delete(exam)
        db.session.commit()
        return jsonify({"message": "Exam deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": str(e)}), 500
    
# --- 7. TOTAL STUDENT COUNT ---
@admin_bp.route('/total-students', methods=['GET'])
@jwt_required()
def get_total_students():
    count = User.query.filter_by(role='student').count()
    return jsonify({"total_students": count}), 200

# --- 8. PLATFORM ANALYTICS ---
@admin_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_platform_analytics():
    try:
        results = Result.query.all()
        total_attempts = len(results)
        
        if total_attempts == 0:
            return jsonify({
                "global_average": 0,
                "pass_ratio": 0,
                "popular_exam": "No Exams Taken"
            }), 200

        total_percentage = sum((r.score / r.total_questions) * 100 for r in results)
        global_avg = round(total_percentage / total_attempts, 1)

        pass_count = sum(1 for r in results if (r.score / r.total_questions) * 100 >= 40)
        pass_ratio = round((pass_count / total_attempts) * 100, 1)

        popular_exam_data = db.session.query(
            Exam.title, db.func.count(Result.id).label('count')
        ).join(Result).group_by(Exam.id).order_by(db.desc('count')).first()
        
        popular_exam = popular_exam_data[0] if popular_exam_data else "N/A"

        return jsonify({
            "global_average": global_avg,
            "pass_ratio": pass_ratio,
            "popular_exam": popular_exam
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 9. PASSWORD RESET ---
@admin_bp.route('/student/<int:user_id>/reset-password', methods=['POST'])
@jwt_required()
def reset_password(user_id):
    try:
        student = User.query.get(user_id)
        if not student:
            return jsonify({"message": "Student not found"}), 404
        student.set_password('123456') 
        db.session.commit()
        return jsonify({"message": "Password reset to default (123456)"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 10. REGISTRATION TOGGLE ---
@admin_bp.route('/toggle-registration', methods=['POST'])
@jwt_required()
def toggle_registration():
    try:
        setting = SystemSetting.query.filter_by(key='allow_registration').first()
        if not setting:
            setting = SystemSetting(key='allow_registration', value=True)
            db.session.add(setting)
        
        setting.value = not setting.value
        db.session.commit()
        return jsonify({"is_open": setting.value}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 11. REGISTRATION STATUS ---
@admin_bp.route('/registration-status', methods=['GET'])
def get_reg_status():
    setting = SystemSetting.query.filter_by(key='allow_registration').first()
    if not setting:
        setting = SystemSetting(key='allow_registration', value=True)
        db.session.add(setting)
        db.session.commit()
    return jsonify({"is_open": setting.value}), 200

# --- 12. TOGGLE STUDENT STATUS (NEW) ---
@admin_bp.route('/toggle-student-status/<int:user_id>', methods=['POST'])
@jwt_required()
def toggle_status(user_id):
    try:
        user = User.query.get_or_404(user_id)
        user.is_active = not user.is_active
        db.session.commit()
        return jsonify({
            "message": f"User {user.username} is now {'Active' if user.is_active else 'Inactive'}", 
            "is_active": user.is_active
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# --- 13. GET SINGLE EXAM DETAILS (For the Edit Page) ---
@admin_bp.route('/exam/<int:exam_id>', methods=['GET'])
@jwt_required()
def get_single_exam(exam_id):
    try:
        exam = Exam.query.get_or_404(exam_id)
        questions = []
        for q in exam.questions:
            questions.append({
                "id": q.id,
                "type": getattr(q, 'type', 'mcq'), 
                "text": q.text,
                "option_a": q.option_a,
                "option_b": q.option_b,
                "option_c": q.option_c,
                "option_d": q.option_d,
                "correct_option": q.correct_option
            })
            
        return jsonify({
            "id": exam.id,
            "title": exam.title,
            "duration": exam.duration,
            "attempts_allowed": getattr(exam, 'attempts_allowed', 1),
            "price": getattr(exam, 'price', 0.0), 
            "questions": questions
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- 14. UPDATE EXAM (Save Changes) ---
@admin_bp.route('/exam/<int:exam_id>', methods=['PUT'])
@jwt_required()
def update_exam(exam_id):
    try:
        data = request.get_json()
        exam = Exam.query.get_or_404(exam_id)

        # 1. Update basic info
        exam.title = data['title']
        exam.duration = int(data['duration'])
        exam.attempts_allowed = int(data.get('attempts_allowed', 1))
        
        # Update the price if the admin changed it
        if 'price' in data:
            exam.price = float(data['price'])

        # 2. Delete old questions
        Question.query.filter_by(exam_id=exam_id).delete()

        # 3. Add the updated list of questions
        for q in data['questions']:
            question = Question(
                exam_id=exam.id,
                type=q.get('type', 'mcq'),
                text=q['text'],
                option_a=q.get('option_a'),
                option_b=q.get('option_b'),
                option_c=q.get('option_c'),
                option_d=q.get('option_d'),
                correct_option=q['correct_option']
            )
            db.session.add(question)

        db.session.commit()
        return jsonify({"message": "Exam updated successfully!"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500