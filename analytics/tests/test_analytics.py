import pytest
import sqlite3
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../src"))

import app as flask_app

@pytest.fixture
def client(tmp_path):
    db_path = str(tmp_path / "test.db")
    conn = sqlite3.connect(db_path)
    conn.executescript("""
        CREATE TABLE urls (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            short_code TEXT UNIQUE NOT NULL,
            original_url TEXT NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT
        );
        CREATE TABLE clicks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            short_code TEXT NOT NULL,
            clicked_at TEXT NOT NULL,
            user_agent TEXT,
            ip_hash TEXT
        );
        INSERT INTO urls (short_code, original_url, created_at) VALUES ('abc123', 'https://google.com', '2026-01-01T00:00:00Z');
        INSERT INTO clicks (short_code, clicked_at) VALUES ('abc123', '2026-01-01T00:00:00Z');
        INSERT INTO clicks (short_code, clicked_at) VALUES ('abc123', '2026-01-02T00:00:00Z');
    """)
    conn.commit()
    conn.close()
    flask_app.DB_PATH = db_path
    flask_app.app.config["TESTING"] = True
    with flask_app.app.test_client() as client:
        yield client

def test_health(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"

def test_summary(client):
    res = client.get("/analytics/summary")
    assert res.status_code == 200
    data = res.get_json()
    assert "total_urls" in data
    assert "total_clicks" in data
    assert "clicks_last_24h" in data

def test_top(client):
    res = client.get("/analytics/top")
    assert res.status_code == 200
    data = res.get_json()
    assert isinstance(data, list)
    assert len(data) <= 10

def test_code_analytics(client):
    res = client.get("/analytics/abc123")
    assert res.status_code == 200
    data = res.get_json()
    assert isinstance(data, list)
    assert sum(day["clicks"] for day in data) == 2

def test_summary_counts(client):
    data = client.get("/analytics/summary").get_json()
    assert data["total_urls"] == 1
    assert data["total_clicks"] == 2
    assert data["clicks_last_24h"] == 0  # both test clicks are from January

def test_unknown_code_returns_404(client):
    res = client.get("/analytics/doesnotexist")
    assert res.status_code == 404

def test_invalid_code_returns_400(client):
    res = client.get("/analytics/bad code!")
    assert res.status_code == 400

