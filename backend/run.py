from app import create_app
from app.extensions import db
from app.models import User
from werkzeug.security import generate_password_hash

app = create_app()

def seed_admin():
    """Automatically creates or updates the default admin."""
    admin_email = "admin@quizhub.com"
    
    # Check if admin already exists
    existing_admin = User.query.filter_by(email=admin_email).first()
    
    if not existing_admin:
        default_admin = User(
            username="Admin",
            email=admin_email,
            password="admin123", # Plain text
            role="admin",
            is_active=True
        )
        db.session.add(default_admin)
        db.session.commit()
        print("✅ Default Admin created: Admin / admin123")
    else:
        # 🛠️ THE FIX: Force update the password to plain text if it exists
        existing_admin.password = "admin123"
        db.session.commit()
        print("🔄 Admin password was reset to: admin123")

if __name__ == '__main__':
    with app.app_context():
        # This ensures the 'is_active' column is created in the DB
        db.create_all() 
        
        # This creates your SuhanaAdmin user
        seed_admin() 
        
    print("🚀 Server starting on http://localhost:5000")
    app.run(debug=True, host='localhost', port=5000)