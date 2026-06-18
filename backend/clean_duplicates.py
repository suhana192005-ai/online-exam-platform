from run import app
from app.extensions import db
from app.models import User, Result

with app.app_context():
    print("🔍 Scanning database for duplicate students...")
    
    # Get all students
    students = User.query.filter_by(role='student').all()
    
    seen_users = {}
    removed_count = 0
    
    for student in students:
        # Make the username lowercase to catch "Lucy" and "lucy" as the same person
        username = student.username.strip().lower()
        
        if username in seen_users:
            # We found a duplicate!
            original_student = seen_users[username]
            duplicate_student = student
            
            # Count how many exams each account has taken
            orig_results_count = Result.query.filter_by(user_id=original_student.id).count()
            dup_results_count = Result.query.filter_by(user_id=duplicate_student.id).count()
            
            # Keep the account that actually has exam data
            if dup_results_count > orig_results_count:
                # The "duplicate" actually has the data, so delete the "original" empty one
                Result.query.filter_by(user_id=original_student.id).delete()
                db.session.delete(original_student)
                seen_users[username] = duplicate_student # Update our tracker
                print(f"🗑️ Deleted empty duplicate: {original_student.username} (ID: {original_student.id})")
            else:
                # The original has the data (or they are both empty), delete the duplicate
                Result.query.filter_by(user_id=duplicate_student.id).delete()
                db.session.delete(duplicate_student)
                print(f"🗑️ Deleted empty duplicate: {duplicate_student.username} (ID: {duplicate_student.id})")
                
            removed_count += 1
        else:
            # First time seeing this name, add it to our tracker
            seen_users[username] = student
            
    # Save all the deletions
    db.session.commit()
    print(f"✅ Cleanup complete! Successfully removed {removed_count} duplicate accounts.")