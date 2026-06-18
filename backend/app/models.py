from app.extensions import db
from datetime import datetime

class User(db.Model):
    """Stores user credentials and roles (Admin/Student)."""
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), default='student')
    is_active = db.Column(db.Boolean, default=True) 
    
    # Relationships
    results = db.relationship('Result', backref='user', lazy=True)
    exams_created = db.relationship('Exam', backref='creator', lazy=True)
    unlocked_exams = db.relationship('UnlockedExam', backref='student', lazy=True)

class Exam(db.Model):
    """Stores exam metadata and its relationship to questions and results."""
    __tablename__ = 'exams'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    duration = db.Column(db.Integer, nullable=False) # Duration in minutes
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    
    attempts_allowed = db.Column(db.Integer, default=1) 
    price = db.Column(db.Float, default=0.0)
    
    # Relationships 
    questions = db.relationship('Question', backref='exam', cascade="all, delete-orphan", lazy=True)
    results = db.relationship('Result', backref='exam', cascade="all, delete-orphan", lazy=True)
    unlocked_by = db.relationship('UnlockedExam', backref='exam_ref', cascade="all, delete-orphan", lazy=True)

class Question(db.Model):
    """Stores individual questions for exams, supporting multiple formats."""
    __tablename__ = 'questions'
    id = db.Column(db.Integer, primary_key=True)
    exam_id = db.Column(db.Integer, db.ForeignKey('exams.id'), nullable=False)
    type = db.Column(db.String(20), default='mcq') 
    text = db.Column(db.Text, nullable=False)
    
    option_a = db.Column(db.String(200))
    option_b = db.Column(db.String(200))
    option_c = db.Column(db.String(200))
    option_d = db.Column(db.String(200))
    
    correct_option = db.Column(db.String(200), nullable=False)

class Result(db.Model):
    __tablename__ = 'results'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    exam_id = db.Column(db.Integer, db.ForeignKey('exams.id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total_questions = db.Column(db.Integer, nullable=False) 
    date_taken = db.Column(db.DateTime, default=datetime.utcnow)
    
    # 🛠️ UPDATED: Added explicit relationships to prevent silent backend query failures
    user_detail = db.relationship('User', foreign_keys=[user_id], overlaps="results,user")
    exam_detail = db.relationship('Exam', foreign_keys=[exam_id], overlaps="exam,results")

class SystemSetting(db.Model):
    __tablename__ = 'system_settings'
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), unique=True, nullable=False)
    value = db.Column(db.Boolean, default=True)

    def __init__(self, key, value):
        self.key = key
        self.value = value

class UnlockedExam(db.Model):
    """Tracks which students have paid for and unlocked premium exams."""
    __tablename__ = 'unlocked_exams'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    exam_id = db.Column(db.Integer, db.ForeignKey('exams.id'), nullable=False)
    unlocked_at = db.Column(db.DateTime, default=datetime.utcnow)