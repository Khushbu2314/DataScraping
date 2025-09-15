from flask import Flask, render_template
from flask_mysqldb import MySQL
from functions.domain_scrape_csv import get_domain_scrape_data_by_csv
from functions.justdial_city_data import get_city_data
from functions.justdial_keyword_data import get_keyword_data
from functions.justdial_data import get_justdial_data
import secrets

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.secret_key = secrets.token_hex(16)
# MySQL Configuration
app.config["MYSQL_HOST"] = "localhost"
app.config["MYSQL_USER"] = "root"
app.config["MYSQL_PASSWORD"] = "root"
app.config["MYSQL_DB"] = "DataScraping"

# Initialize MySQL
mysql = MySQL(app)


@app.route("/", methods=["GET"], endpoint="index")
def index():
    city_data = get_city_data(fetch_only=True)
    return render_template(
        "dashboard-justdial-city-data.html", result={"data": city_data, "city": ""}
    )


@app.route("/justdial_city_data", methods=["POST"], endpoint="justdial_city")
def justdial_city():
    return get_city_data()



@app.route("/justdial_keyword_data", methods=["POST"], endpoint="justdial_keyword")
def justdial_keyword():
    return get_keyword_data()


@app.route("/justdial_data", methods=["GET","POST"], endpoint="justdial_data")
def justdial_data():
    return get_justdial_data()

# upload .csv
# @app.route("/domain_scrape_csv", methods=["POST"], endpoint="domain_scrape_csv")
# def domain_scrape_csv():
#     return get_domain_scrape_data_by_csv()


if __name__ == "__main__":
    app.run(debug=True, port=8000)
