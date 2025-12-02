from flask import Flask

app = Flask(__name__)

@app.route("/")
def hello_world():
    return "<p>Hello, World!</p>"

@app.route("/api/socket-listener",methods=["POST"])
def POST_socket_listener():
        return request.data