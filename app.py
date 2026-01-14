from flask import Flask, render_template, request, jsonify
import sqlite3


app = Flask(__name__)

def init_db():
    conn = sqlite3.connect("leaderboard.db")
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            score INTEGER NOT NULL
        )
    """)
    conn.commit()
    conn.close()

    init_db()

def get_db():
    return sqlite3.connect("leaderboard.db")


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/score", methods=["POST"])
def save_score():
    data = request.json
    name = data["name"]
    score = data["score"]


    db = get_db()
    cur = db.cursor()
    cur.execute("INSERT INTO scores (name, score) VALUES (?, ?)", (name, score))
    db.commit()
    db.close()

    return jsonify({"status": "ok"})


@app.route("/leaderboard")
def leaderboard():
    db = get_db()
    cur = db.cursor()
    cur.execute("SELECT name, score FROM scores ORDER BY score DESC LIMIT 10")
    rows = cur.fetchall()
    db.close()
    return jsonify(rows)


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
