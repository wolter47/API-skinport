from flask import Flask, request, render_template, jsonify
from price_analyzer import calculate_profit_rating
from dotenv import load_dotenv
import os
import hmac

load_dotenv("../.env")

SCANNER_TOKEN = os.environ["SCANNER_TOKEN"] 

app = Flask(__name__)

items = []

@app.route("/")
def dashboard():
    return render_template("index.html", Items=items)

@app.post("/api/socket")
def POST_socket_listener():
    request_token = request.headers.get("X-Scanner-Token", "")
    if not hmac.compare_digest(request_token, SCANNER_TOKEN):
        return "",401

    data = request.get_json(silent=True) or {}
    if not all(k in data for k in ("market_hash_name", "price", "link")):
        return "", 400
    
    items.append(calculate_profit_rating(
        market_hash_name=data["market_hash_name"],
        price=data["price"],
        link=data["link"],
    ))
    return "", 204

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)