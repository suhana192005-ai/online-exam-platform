from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Exam, Question, db

admin_bp = Blueprint('admin', __name__)

# Middleware to check if user is admin
def check_admin():
    claims = get_jwt_identity()
    if claims['role'] != 'admin':
        return False
    return True

@admin_bp.route('/create-exam', methods=['POST'])
@jwt_required()
def create_exam():
    if not check_admin():
        return jsonify({"error": "Unauthorized"}), 403

    data = request.json
    current_user = get_jwt_identity()

    new_exam = Exam(
        title=data['title'],
        description=data.get('description', ''),
        duration_minutes=data['duration'],
        created_by=current_user['id']
    )
    db.session.add(new_exam)
    db.session.commit()
    return jsonify({"message": "Exam created", "exam_id": new_exam.id}), 201

@admin_bp.route('/add-question', methods=['POST'])
@jwt_required()
def add_question():
    if not check_admin():
        return jsonify({"error": "Unauthorized"}), 403

    data = request.json
    new_q = Question(
        exam_id=data['exam_id'],
        text=data['text'],
        option_a=data['option_a'],
        option_b=data['option_b'],
        option_c=data['option_c'],
        option_d=data['option_d'],
        correct_option=data['correct_option']
    )
    db.session.add(new_q)
    db.session.commit()
    return jsonify({"message": "Question added successfully"}), 201