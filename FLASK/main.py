from flask import Flask, request

app = Flask(__name__)

socket_data = []

@app.route("/")
def hello_world():
    return socket_data

@app.route("/api/socket-listener",methods=["POST"])
def POST_socket_listener():
    socket_data.append(request.get_json()["json"])
    return "200"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)