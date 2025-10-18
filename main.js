import APIHandler from './JS/API_handler.js';
import DBHandler from './JS/DB_handler.js';

const apiInstance = new APIHandler(Date.now());
const dbInstance= new DBHandler();

// initialize database connection
dbInstance.connectDB();

// connect to skinport websocket and listen to sale feed
apiInstance.webSocketConnect();
apiInstance.listenToSaleFeed();
// start checking sales history every 37.5 seconds
apiInstance.checkSalesHistory();
