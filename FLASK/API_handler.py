from flask import Flask, request, render_template


# http://localhost:5000
app = Flask(__name__)

items = []

@app.route("/")
def hello_world():
    return render_template("index.html", Cases=items)

@app.route("/api/socket",methods=["POST"])
def POST_socket_listener():
    data = request.get_json()["json"]
    print(data)
    items.append(data["market_hash_name"])
    return "200"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)