import mysql.connector
from config import DB_CONFIG

def init_database():
    try:
        conn = mysql.connector.connect(
            host=DB_CONFIG['host'],
            user=DB_CONFIG['user'],
            password=DB_CONFIG['password']
        )
        cursor = conn.cursor()
        
        cursor.execute("CREATE DATABASE IF NOT EXISTS event_management")
        
        cursor.close()
        conn.close()
        
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS events (
                id INT AUTO_INCREMENT PRIMARY KEY,
                client_name VARCHAR(100) NOT NULL,
                client_email VARCHAR(100) NOT NULL,
                client_phone VARCHAR(20) NOT NULL,
                event_type VARCHAR(50) NOT NULL,
                event_date DATE NOT NULL,
                event_time TIME NOT NULL,
                guests_count INT NOT NULL,
                location VARCHAR(200) NOT NULL,
                budget DECIMAL(10, 2) NOT NULL,
                special_requests TEXT,
                status VARCHAR(20) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS team_members (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                role VARCHAR(50) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                available BOOLEAN DEFAULT TRUE
            )
        """)
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS assignments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                event_id INT NOT NULL,
                team_member_id INT NOT NULL,
                assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (event_id) REFERENCES events(id),
                FOREIGN KEY (team_member_id) REFERENCES team_members(id)
            )
        """)
        
        cursor.execute("SELECT COUNT(*) FROM team_members")
        count = cursor.fetchone()[0]
        
        if count == 0:
            team_data = [
                ('Иван Петров', 'Координатор', '+7-900-123-4567'),
                ('Мария Сидорова', 'Декоратор', '+7-900-234-5678'),
                ('Алексей Смирнов', 'Техник', '+7-900-345-6789'),
                ('Ольга Кузнецова', 'Кейтеринг', '+7-900-456-7890'),
                ('Дмитрий Волков', 'Ведущий', '+7-900-567-8901'),
                ('Анна Морозова', 'Фотограф', '+7-900-678-9012'),
                ('Сергей Новиков', 'Видеограф', '+7-900-789-0123'),
                ('Елена Соколова', 'Флорист', '+7-900-890-1234'),
                ('Павел Орлов', 'Звукорежиссер', '+7-900-901-2345'),
                ('Наталья Лебедева', 'Стилист', '+7-900-012-3456'),
                ('Андрей Козлов', 'Шеф-повар', '+7-900-123-4568'),
                ('Виктория Белова', 'Официант', '+7-900-234-5679')
            ]
            cursor.executemany(
                "INSERT INTO team_members (name, role, phone) VALUES (%s, %s, %s)",
                team_data
            )
            conn.commit()
        
        cursor.close()
        conn.close()
        
        return True
        
    except mysql.connector.Error as e:
        print(f"Error: {e}")
        return False

if __name__ == '__main__':
    init_database()
