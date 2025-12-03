import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

let con = mysql.createConnection({
    host: process.env.DB_HOSTNAME,
    port: process.env.DB_PORT_INTERNAL,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
});

class DB_Handler {
    constructor() {
        this.connection = con;
    }
    async connectDB() {
        return new Promise((resolve, reject) => {
            console.log("Connecting to database...");

            con.connect((err) => {
                if (err) {
                    console.error("Database error:", err);
                    return reject(err);
                }

                console.log("Connected to database");
                resolve();
            });
        });
    }
    async viewTable(tableName) {
        const query = `SELECT * FROM ${tableName}`;
        con.query(query, function (err, result, fields) {
            if (err) throw err;
            console.log(result);
        });
    }
    replaceData(data) {
        for (let i = 0; i < data.length; i++) {
            const columns = `(market_hash_name, min, max, avg, median, volume)`;

            const filtered = Object.fromEntries(
                Object.entries(data[i]).filter(
                    ([key, value]) =>
                        value !== null && typeof value !== "string"
                )
            );

            const tableNames = Object.keys(filtered); //get table names

            tableNames.forEach((tableName) => {
                const values = Object.values(filtered[tableName]);
                const query = `REPLACE INTO tblSkinport_${tableName}${columns} VALUES ("${data[i].market_hash_name}", ${values[0]}, ${values[1]}, ${values[2]}, ${values[3]}, ${values[4]})`;
                con.query(query, values, function (err) {
                    if (err) throw err;
                });
            });

            // for(let j = 0; j < tableNames.length; j++) {
            //     const values = Object.values(filtered.tableNames[j]);
            //     console.log(values);
            //     const query = `REPLACE INTO tblSkinport_${tableNames[j]}${columns} VALUES ?`;
            //     con.query(query, [values])
            // }
        }
        console.log("data replaced");
    }
}
export default DB_Handler;
