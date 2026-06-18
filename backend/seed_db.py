from run import app, db, User, Exam, Question
from werkzeug.security import generate_password_hash

with app.app_context():
    # 1. Create a Teacher (if not exists)
    if not User.query.filter_by(username='teacher1').first():
        teacher = User(username='teacher1', email='teacher1@test.com', password=generate_password_hash('password'), role='admin')
        db.session.add(teacher)
        db.session.commit()
        print("✅ Teacher Created (User: teacher1, Pass: password)")

    # 2. Create an Exam
    teacher = User.query.filter_by(username='teacher1').first()
    if not Exam.query.filter_by(title='Python Basics').first():
        exam = Exam(title='Python Basics', duration=30, created_by=teacher.id)
        db.session.add(exam)
        db.session.commit()
        print("✅ Exam Created: 'Python Basics'")

        # 3. Add a Question
        q1 = Question(exam_id=exam.id, text='What is 2+2?', question_type='MCQ', option_a='3', option_b='4', option_c='5', option_d='6', correct_option='B')
        db.session.add(q1)
        db.session.commit()
        print("✅ Question Added")
    else:
        print("ℹ️ Exam already exists.")

    print("\n🎉 DATABASE SEEDED SUCCESSFULLY! Restart your backend now.")