import os

class Config:
    # Use SQLite for development (creates a file named app.db)
    SQLALCHEMY_DATABASE_URI = 'sqlite:///exam_platform.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Secret key for signing JWT tokens (Change this in production!)
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'super-secret-key-123'