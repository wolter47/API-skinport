import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv("../.env")

dbInstance = mysql.connector.connect(
    host=os.getenv("DB_HOSTNAME"),
    port=os.getenv("DB_PORT_INTERNAL"),
    user=os.getenv("MYSQL_USER"),
    password=os.getenv("MYSQL_PASSWORD"),
    database=os.getenv("MYSQL_DATABASE")
)


def fetch_item_data(table, market_hash_name):
    cursor = dbInstance.cursor()

    query = f"""
        SELECT `min`, `max`, `avg`, `median`, `volume`
        FROM `{table}`
        WHERE market_hash_name=%s
    """

    cursor.execute(query, (market_hash_name,))
    result = cursor.fetchone()

    if not result:
        raise Exception("this item does not exist in the database ..")

    return {
        "min": result[0],
        "max": result[1],
        "avg": result[2],
        "median": result[3],
        "volume": result[4]
    }

def GetAllItemPrices(market_hash_name="*"):
    return {
        "24h": fetch_item_data("tblSkinport_last_24_hours", market_hash_name),
        "7days": fetch_item_data("tblSkinport_last_7_days", market_hash_name),
        "30days": fetch_item_data("tblSkinport_last_30_days", market_hash_name),
        "90days": fetch_item_data("tblSkinport_last_90_days", market_hash_name)
    }