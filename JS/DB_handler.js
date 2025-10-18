import mysql from 'mysql2';

let con = mysql.createConnection({
  host: "localhost",
  user: "cs2user",
  password: "cs2password"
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
}

export default DBHandler;