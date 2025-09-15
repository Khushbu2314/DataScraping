from flask import jsonify, render_template, request, session
import MySQLdb.cursors
from flask_mysqldb import MySQL
mysql = MySQL()
from flask import request
def get_justdial_data():
    try:
        data = request.get_json(silent=True) or request.form
        city = data.get('city')
        service = data.get('service')
    
        conn = mysql.connection
        cursor = conn.cursor(MySQLdb.cursors.DictCursor)
        
        cursor.execute("""
            SELECT id, company_name, phone_number, email, location, scraped_at, service 
            FROM raw_data 
            WHERE location=%s AND service=%s 
            ORDER BY id ASC
        """, (city,service))
        
        company_data = cursor.fetchall()
        return render_template('dashboard-justdial-data.html',results={
            "city":city,
            "service":service,
            "data":company_data
        })


    except Exception as e:
        print(f" Error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500