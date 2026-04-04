from flask import Flask, request, render_template, jsonify
from price_analyzer import calculate_profit_rating

# http://localhost:5000
app = Flask(__name__)

items = []

@app.route("/")
def hello_world():
    return render_template("index.html", Cases=items)

@app.route("/api/socket",methods=["POST"])
def POST_socket_listener():
    data = request.get_json([])
    
    items.append(calculate_profit_rating(
        market_hash_name=data["market_hash_name"],
        price=data["price"],
        link=data["link"]
    ))


    return jsonify({
        "status": "success",
        "message": "Request received"
    }), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)