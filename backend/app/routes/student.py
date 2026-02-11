from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Exam, Question, Result, db

student_bp = Blueprint('student', __name__)

@student_bp.route('/exams', methods=['GET'])
@jwt_required()
def get_all_exams():
    exams = Exam.query.all()
    output = []
    for exam in exams:
        output.append({
            "id": exam.id,
            "title": exam.title,
            "duration": exam.duration_minutes
        })
    return jsonify(output), 200

@student_bp.route('/exam/<int:exam_id>', methods=['GET'])
@jwt_required()
def start_exam(exam_id):
    exam = Exam.query.get_or_404(exam_id)
    questions = []
    for q in exam.questions:
        questions.append({
            "id": q.id,
            "text": q.text,
            "options": {
                "A": q.option_a,
                "B": q.option_b,
                "C": q.option_c,
                "D": q.option_d
            }
        })
    return jsonify({"title": exam.title, "questions": questions, "duration": exam.duration_minutes}), 200

@student_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_exam():
    current_user = get_jwt_identity()
    data = request.json
    exam_id = data['exam_id']
    answers = data['answers'] # Format: {"question_id": "A", "question_id": "C"}
    
    exam = Exam.query.get_or_404(exam_id)
    score = 0
    total_questions = len(exam.questions)

    # Calculate Score
    for question in exam.questions:
        qid = str(question.id)
        if qid in answers and answers[qid] == question.correct_option:
            score += 1
            
    # Save Result
    result = Result(
        student_id=current_user['id'],
        exam_id=exam_id,
        score=score,
        total_questions=total_questions
    )
    db.session.add(result)
    db.session.commit()
    
    return jsonify({"message": "Exam submitted", "score": score, "total": total_questions}), 200