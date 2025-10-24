from flask import Flask, render_template, request, jsonify
import mysql.connector
from config import DB_CONFIG
import traceback

app = Flask(__name__, 
            template_folder='admin_templates', 
            static_folder='admin_static',
            static_url_path='/static')

def get_db():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Exception as e:
        raise

@app.route('/')
def index():
    return render_template('dashboard.html')

@app.route('/api/events')
def get_events():
    db = None
    cursor = None
    try:
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM events ORDER BY created_at DESC")
        events = cursor.fetchall()
        
        for event in events:
            if event.get('event_date'):
                event['event_date'] = str(event['event_date'])
            if event.get('event_time'):
                event['event_time'] = str(event['event_time'])
            if event.get('created_at'):
                event['created_at'] = str(event['created_at'])
        
        return jsonify(events)
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

@app.route('/api/events/<int:event_id>/status', methods=['PUT'])
def update_status(event_id):
    db = None
    cursor = None
    try:
        data = request.json
        db = get_db()
        cursor = db.cursor()
        cursor.execute("UPDATE events SET status = %s WHERE id = %s", (data['status'], event_id))
        db.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

@app.route('/api/team')
def get_team():
    db = None
    cursor = None
    try:
        db = get_db()
        cursor = db.cursor(dictionary=True)
        
        query = """
            SELECT 
                t.*,
                COUNT(CASE WHEN e.status IN ('confirmed', 'pending') THEN 1 END) as active_assignments
            FROM team_members t
            LEFT JOIN assignments a ON t.id = a.team_member_id
            LEFT JOIN events e ON a.event_id = e.id
            GROUP BY t.id
            ORDER BY t.name
        """
        cursor.execute(query)
        team = cursor.fetchall()
        
        for member in team:
            member['available'] = member['active_assignments'] == 0
        
        return jsonify(team)
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

@app.route('/api/assign', methods=['POST'])
def assign_team():
    db = None
    cursor = None
    try:
        data = request.json
        db = get_db()
        cursor = db.cursor()
        cursor.execute("INSERT INTO assignments (event_id, team_member_id) VALUES (%s, %s)",
                       (data['event_id'], data['team_id']))
        db.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

@app.route('/api/assignments/<int:event_id>')
def get_assignments(event_id):
    db = None
    cursor = None
    try:
        db = get_db()
        cursor = db.cursor(dictionary=True)
        query = """SELECT t.*, a.assigned_at FROM team_members t
                   JOIN assignments a ON t.id = a.team_member_id
                   WHERE a.event_id = %s"""
        cursor.execute(query, (event_id,))
        assignments = cursor.fetchall()
        
        for assignment in assignments:
            if assignment.get('assigned_at'):
                assignment['assigned_at'] = str(assignment['assigned_at'])
        
        return jsonify(assignments)
    except Exception as e:
        return jsonify([])
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

@app.route('/api/team-workload/<int:team_id>')
def get_team_workload(team_id):
    db = None
    cursor = None
    try:
        db = get_db()
        cursor = db.cursor()
        query = """SELECT COUNT(*) FROM assignments a
                   JOIN events e ON a.event_id = e.id
                   WHERE a.team_member_id = %s 
                   AND e.status IN ('pending', 'confirmed')"""
        cursor.execute(query, (team_id,))
        count = cursor.fetchone()[0]
        return jsonify({'count': count})
    except Exception as e:
        return jsonify({'count': 0})
    finally:
        if cursor:
            cursor.close()
        if db:
            db.close()

if __name__ == '__main__':
    app.run(port=5001, debug=True)
