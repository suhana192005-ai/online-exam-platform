from app.extensions import db
from app.models import User
from werkzeug.security import generate_password_hash

def seed_admin():
    """Automatically creates a default admin if none exists."""
    admin_email = "admin@quizhub.com"
    
    # Check if admin already exists to avoid duplicates
    existing_admin = User.query.filter_by(email=admin_email).first()
    
    if not existing_admin:
        default_admin = User(
            username="Admin",
            email=admin_email,
            # 🛠️ FIXED: Save as plain text so it matches your auth.py login logic
            password="admin123", 
            role="admin",
            is_active=True  
        )
        db.session.add(default_admin)
        db.session.commit()
        print("✅ Default Admin created: admin@quizhub.com / admin123")
    else:
        print("ℹ️ Admin account already exists.")