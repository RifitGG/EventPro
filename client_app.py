from flask import Flask, render_template, request, jsonify
import mysql.connector
from config import DB_CONFIG
import traceback

app = Flask(__name__, 
            template_folder='client_templates', 
            static_folder='client_static',
            static_url_path='/static')

def get_db():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Exception as e:
        print(f"Database connection error: {e}")
        raise

@app.route('/')
def index():
    return render_template('landing.html')

@app.route('/booking')
def booking():
    return render_template('index.html')

@app.route('/api/book', methods=['POST'])
def book_event():
    db = None
    cursor = None
    try:
        data = request.json
        print(f"Received data: {data}")
        
        db = get_db()
        cursor = db.cursor()
        
        query = """INSERT INTO events 
                   (client_name, client_email, client_phone, event_type, event_date, 
                    event_time, guests_count, location, budget, services, status) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
        
        values = (
            data.get('client_name', ''),
            data.get('client_email', ''),
            data.get('client_phone', ''),
            data.get('event_type', ''),
            data.get('event_date', ''),
            data.get('event_time', ''),
            data.get('guests_count', 0),
            data.get('location', ''),
            data.get('budget', 0),
            data.get('services', ''),
            data.get('status', 'pending')
        )
        
        cursor.execute(query, values)
        db.commit()
        event_id = cursor.lastrowid
        
        cursor.close()
        db.close()
        
        return jsonify({'success': True, 'order_id': event_id})
        
    except mysql.connector.Error as e:
        traceback.print_exc()
        return jsonify({'success': False, 'error': f'Ошибка базы данных: {str(e)}'}), 500
    except Exception as e:
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

if __name__ == '__main__':
    app.run(port=5000, debug=True)
