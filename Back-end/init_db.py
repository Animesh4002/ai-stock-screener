import os
import psycopg2

def init_database():
    db_url = os.environ.get("DATABASE_URL")
    
    if not db_url:
        print("ERROR: DATABASE_URL is not set.")
        return

    conn = psycopg2.connect(db_url)
    cur = conn.cursor()

    print("Creating tables...")
    
    # 1. Users Table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            email VARCHAR(120) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    # 2. Recommendations Table (Stores the LangGraph output)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS stock_recommendations (
            id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES users(id),
            category VARCHAR(50) NOT NULL,
            ticker VARCHAR(20) NOT NULL,
            entry_price NUMERIC(10, 2) NOT NULL,
            target_price NUMERIC(10, 2) NOT NULL,
            stop_loss NUMERIC(10, 2) NOT NULL,
            score INTEGER NOT NULL,
            conviction VARCHAR(20) NOT NULL,
            thesis TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    conn.commit()
    cur.close()
    conn.close()
    print("✅ Database initialized successfully!")

if __name__ == "__main__":
    init_database()