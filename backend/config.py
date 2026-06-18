import os
from datetime import timedelta

class Config:
    # Security Keys
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev_key_123'
    
    # 🛠️ CRITICAL FIX 1: Hardcode this string so it NEVER changes when Flask auto-restarts
    JWT_SECRET_KEY = 'quizhub-super-secret-key-2026-production'
    
    # Database Configuration (Using quizhub.db)
    SQLALCHEMY_DATABASE_URI = 'sqlite:///quizhub.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # 🛠️ CRITICAL FIX 2: Make Login Last 24 Hours
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)