import sqlite3
import os

# Path to your database file
db_path = os.path.join('instance', 'quizhub.db')

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # 1. Inject the 'price' column into your existing 'exams' table safely
        cursor.execute("ALTER TABLE exams ADD COLUMN price FLOAT DEFAULT 0.0;")
        print("✅ Successfully added 'price' column to exams table.")
    except sqlite3.OperationalError:
        print("⚠ 'price' column already exists or table structure matches.")

    try:
        # 2. Create the brand new 'unlocked_exams' table manually
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS unlocked_exams (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                exam_id INTEGER NOT NULL,
                unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(exam_id) REFERENCES exams(id)
            );
        """)
        print("✅ Successfully created 'unlocked_exams' table.")
    except Exception as e:
        print(f"❌ Error creating table: {e}")
        
    conn.commit()
    conn.close()
else:
    print("❌ Database file not found at instance/quizhub.db. Run init_db.py first.")