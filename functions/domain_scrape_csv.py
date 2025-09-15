import pandas as pd
from flask import request, render_template
from flask_mysqldb import MySQL
import MySQLdb.cursors

mysql = MySQL()

def get_domain_scrape_data_by_csv():
    conn = mysql.connection
    cursor = conn.cursor(MySQLdb.cursors.DictCursor)
    file = request.files.get("file")

    if file:
        try:
            df = pd.read_csv(file)
        except Exception as e:
            return render_template("dashboard-domain-csv.html", error=f"Error reading CSV file: {e}")

        # Assuming the CSV has a column named 'domain'
        domains = df['domain'].tolist()
        format_strings = ','.join(['%s'] * len(domains))
        print(format_strings)
