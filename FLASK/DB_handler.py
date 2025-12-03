import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv("../.env")

dbInstance = mysql.connector.connect(
    host = "localhost",
    port = f"{os.getenv("DB_PORT_EXTERNAL")}",
    user = os.getenv("MYSQL_USER"),
    password = os.getenv("MYSQL_PASSWORD"),
    database = os.getenv("MYSQL_DATABASE")
)

mycursor = dbInstance.cursor()

mycursor.execute("SELECT * FROM tblSkinport_last_24_hours")

myresult = mycursor.fetchall()

print(myresult)

