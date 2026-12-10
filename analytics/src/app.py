import os  # read environment variables and build file paths
import re  # check short codes are valid before querying
import sqlite3  # built-in Python module for talking to SQLite
from contextlib import closing  # makes sure each connection gets closed, even on errors

from dotenv import load_dotenv  # lets us read settings from the .env file
from flask import Flask, jsonify  # web framework + JSON responses
from flask_cors import CORS  # allows the browser to call this service from another port

load_dotenv()

app = Flask(__name__)
CORS(app)

# Resolve the database path from this file's folder (analytics/), not from
# wherever the server happens to be started.
SERVICE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.abspath(os.path.join(SERVICE_DIR, os.getenv("DB_PATH", "../db/shortener.db")))

CODE_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,32}$")


def get_db():
    conn = sqlite3.connect(DB_PATH, timeout=5)  # wait up to 5s if Node is writing
    conn.row_factory = sqlite3.Row  # rows behave like dictionaries
    return conn


def query(sql, params=()):
    with closing(get_db()) as conn:
        return [dict(row) for row in conn.execute(sql, params).fetchall()]


@app.route("/health")
def health():
    return jsonify({"status": "ok"})


@app.route("/analytics/summary")
def summary():
    total_urls = query("SELECT COUNT(*) AS n FROM urls")[0]["n"]
    total_clicks = query("SELECT COUNT(*) AS n FROM clicks")[0]["n"]
    # datetime() converts the stored ISO timestamps so the comparison is
    # time-accurate. Comparing the raw text gave wrong counts.
    recent_clicks = query(
        "SELECT COUNT(*) AS n FROM clicks WHERE datetime(clicked_at) >= datetime('now', '-1 day')"
    )[0]["n"]
    return jsonify({
        "total_urls": total_urls,
        "total_clicks": total_clicks,
        "clicks_last_24h": recent_clicks,
    })


@app.route("/analytics/top")
def top():
    rows = query("""
        SELECT u.short_code, u.original_url, COUNT(c.id) AS click_count
        FROM urls u
        LEFT JOIN clicks c ON c.short_code = u.short_code
        GROUP BY u.id
        ORDER BY click_count DESC, u.created_at DESC
        LIMIT 10
    """)
    return jsonify(rows)


@app.route("/analytics/<short_code>")
def code_analytics(short_code):
    if not CODE_PATTERN.match(short_code):
        return jsonify({"error": "Invalid short code"}), 400
    exists = query("SELECT 1 FROM urls WHERE short_code = ?", (short_code,))
    if not exists:
        return jsonify({"error": "Short URL not found"}), 404
    rows = query("""
        SELECT DATE(clicked_at) AS day, COUNT(*) AS clicks
        FROM clicks
        WHERE short_code = ?
        GROUP BY day
        ORDER BY day DESC
    """, (short_code,))
    return jsonify(rows)


@app.errorhandler(404)
def not_found(_):
    return jsonify({"error": "Not found"}), 404


@app.errorhandler(500)
def server_error(_):
    return jsonify({"error": "Something went wrong"}), 500


if __name__ == "__main__":
    app.run(port=int(os.getenv("PORT", 5001)))
