import mysql from 'mysql2';

let con = mysql.createConnection({
  host: "localhost",
  user: "cs2user",
  password: "cs2password",
  database: `CS2-MARKET`
});
class DBHandler {
    constructor() {
        this.connection = con;
    }
    async connectDB() {
        con.connect(function(err) {
            console.log("Connecting to database...");
            if (err) throw err;
            console.log("Connected to database");
        });
    }
    async viewTable(tableName) {
        const query = `SELECT * FROM ??`;
        con.query(query, [tableName], function (err, result, fields) {
            if (err) throw err;
            console.log(result);
        });
    }
}

export default DBHandler;