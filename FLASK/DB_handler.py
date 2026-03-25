import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv("../.env")

dbInstance = mysql.connector.connect(
    host = "localhost",
    port = os.getenv("DB_PORT_EXTERNAL"),
    user = os.getenv("MYSQL_USER"),
    password = os.getenv("MYSQL_PASSWORD"),
    database = os.getenv("MYSQL_DATABASE")
)
def GetItem24hPrices(market_hash_name="*"):
    mycursor = dbInstance.cursor()
    
    mycursor.execute(f"SELECT `min`, `max`, `avg`, `median`, `volume` FROM tblSkinport_last_24_hours WHERE market_hash_name='{market_hash_name}'")

    myresult = list(mycursor.fetchall()[0])
    itemData = {
        "min": myresult[0],
        "max": myresult[1],
        "avg": myresult[2],
        "median": myresult[3],
        "volume": myresult[4]
    }
    return itemData

def GetItem7dPrices(market_hash_name="*"):
    mycursor = dbInstance.cursor()
    
    mycursor.execute(f"SELECT `min`, `max`, `avg`, `median`, `volume` FROM tblSkinport_last_7_days WHERE market_hash_name='{market_hash_name}'")

    myresult = list(mycursor.fetchall()[0])
    itemData = {
        "min": myresult[0],
        "max": myresult[1],
        "avg": myresult[2],
        "median": myresult[3],
        "volume": myresult[4]
    }
    return itemData

def GetItem30dPrices(market_hash_name="*"):
    mycursor = dbInstance.cursor()
    
    mycursor.execute(f"SELECT `min`, `max`, `avg`, `median`, `volume` FROM tblSkinport_last_30_days WHERE market_hash_name='{market_hash_name}'")

    myresult = list(mycursor.fetchall()[0])
    itemData = {
        "min": myresult[0],
        "max": myresult[1],
        "avg": myresult[2],
        "median": myresult[3],
        "volume": myresult[4]
    }
    return itemData

def GetItem90dPrices(market_hash_name="*"):
    mycursor = dbInstance.cursor()
    
    mycursor.execute(f"SELECT `min`, `max`, `avg`, `median`, `volume` FROM tblSkinport_last_90_days WHERE market_hash_name='{market_hash_name}'")

    myresult = list(mycursor.fetchall()[0])
    itemData = {
        "min": myresult[0],
        "max": myresult[1],
        "avg": myresult[2],
        "median": myresult[3],
        "volume": myresult[4]
    }
    return itemData
