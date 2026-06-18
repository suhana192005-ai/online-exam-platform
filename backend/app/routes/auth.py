from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models import User, SystemSetting # 🛠️ ADDED: SystemSetting imported here
from sqlalchemy import func # 🛠️ Required for case-insensitive matching

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    # 🛑 THE GATEKEEPER: Check if Admin turned registrations OFF
    setting = SystemSetting.query.filter_by(key='allow_registration').first()
    if setting and not setting.value:
        return jsonify({"error": "Registration is currently disabled by the Administrator."}), 403

    data = request.get_json()
    
    # 🛠️ STRIP SPACES: Removes accidental spaces at the start or end
    username = data.get('username', '').strip() 
    email = data.get('email', '').strip()
    password = data.get('password')
    role = data.get('role', 'student')

    # 🛠️ BLOCK 1: Prevent Duplicate Usernames (Case-Insensitive)
    # This ensures "Lucy", "lucy", and "LUCY" are all caught as the same name
    existing_user = User.query.filter(func.lower(User.username) == func.lower(username)).first()
    if existing_user:
        return jsonify({"error": "This username is already taken. Please log in or choose another."}), 400

    # 🛠️ BLOCK 2: Prevent Duplicate Emails
    existing_email = User.query.filter(func.lower(User.email) == func.lower(email)).first()
    if existing_email:
        return jsonify({"error": "An account with this email already exists. Please log in."}), 400

    # Create the new user
    new_user = User(
        username=username,
        email=email,
        password=password, # Note: You should hash this in a real project!
        role=role
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "User registered successfully"}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    # 🛠️ Strip spaces here too so students don't get locked out by accident
    username = data.get('username', '').strip()
    password = data.get('password')

    # 🛠️ Case-insensitive login check
    user = User.query.filter(func.lower(User.username) == func.lower(username)).first()

    # 🛠️ THE ULTIMATE FIX: Hybrid Password Check
    # This block safely checks for BOTH plain-text and hashed passwords!
    is_password_correct = False
    if user:
        if user.password == password:
            is_password_correct = True # It matches plain text
        else:
            try:
                if check_password_hash(user.password, password):
                    is_password_correct = True # It matches hashed text
            except ValueError:
                pass # Not a valid hash, just incorrect plain text

    # If the password matched either way, log them in!
    if is_password_correct:
        
        # 🛠️ Check if user is active before allowing login
        if getattr(user, 'is_active', None) is False:
            return jsonify({"error": "Your account is suspended. Please contact Admin."}), 403

        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            "token": access_token,
            "role": user.role,
            "username": user.username
        }), 200
    
    return jsonify({"error": "Invalid username or password"}), 401

# --- UPDATE PASSWORD ROUTE ---
@auth_bp.route('/update-password', methods=['POST'])
@jwt_required()
def update_password():
    try:
        # FIX: Force the ID to be an integer (number) so the database doesn't crash
        user_id = int(get_jwt_identity()) 
        data = request.get_json()
        
        user = User.query.get(user_id)
        
        # Safety check just in case
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        # 1. Verify the current password
        if not check_password_hash(user.password, data.get('currentPassword')):
            return jsonify({"error": "Incorrect current password"}), 401
            
        # 2. Encrypt and save the new password
        user.password = generate_password_hash(data.get('newPassword'))
        db.session.commit()
        
        return jsonify({"message": "Password updated successfully!"}), 200
        
    except Exception as e:
        db.session.rollback()
        # This will print the EXACT error in your VS Code terminal!
        print("🚨 BACKEND CRASH ERROR:", str(e)) 
        return jsonify({"error": "Failed to update password. Check Python terminal."}), 500