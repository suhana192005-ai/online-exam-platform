from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from .extensions import db

jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///quizhub.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = 'super-secret-key'
    app.config.from_object('config.Config')

    # Allows your React app (port 3000) to securely access the Flask API (port 5000)
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}}, supports_credentials=True)
    
    db.init_app(app)
    jwt.init_app(app)

    from . import models 
    from .routes.auth import auth_bp
    from .routes.admin import admin_bp
    from .routes.student import student_bp

    # Prefixing routes helps organize your API (e.g., /api/auth/login)
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(student_bp, url_prefix='/api/student')

    with app.app_context():
        db.create_all()

    return app