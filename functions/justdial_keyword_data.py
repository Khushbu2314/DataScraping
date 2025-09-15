import MySQLdb.cursors
from flask import request, render_template, session
from flask_mysqldb import MySQL


# Initialize MySQL connection
mysql = MySQL()


def get_keyword_data():
    conn = mysql.connection
    cursor = conn.cursor(MySQLdb.cursors.DictCursor)
    service = request.form.get("service")
    session['selected_services'] = service
    city = session.get('selected_city', '') 

    try:
        cursor.execute("SELECT * FROM keyword ORDER BY id ASC")
        results = cursor.fetchall()
        if service and service.lower() not in [row["keyword"].lower() for row in results]:
            cursor.execute("INSERT INTO keyword (keyword) VALUES (%s)", (service,))
            conn.commit()

        cursor.execute("SELECT * FROM keyword ORDER BY id ASC")
        updated_results = cursor.fetchall()
        return render_template(
            "dashboard-justdial-keyword-data.html", result={"data": updated_results, "service": service,"city": city,"message":"Service added successfully"}
        )

    except Exception as e:
        return render_template(
            "dashboard-justdial-keyword-data.html",
            result={"data": [], "service": service, "city": city},
            error=str(e)
        )
