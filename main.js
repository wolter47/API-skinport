import API_Handler from './JS/API_handler.js';
import DB_Handler from './JS/DB_handler.js';

const apiInstance = new API_Handler(Date.now());
const dbInstance= new DB_Handler();

// initialize database connection
await dbInstance.connectDB();

// connect to skinport websocket and listen to sale feed
await apiInstance.webSocketConnect();
await apiInstance.listenToSaleFeed();

// start checking sales history every 37.5 seconds
await apiInstance.checkSalesHistory();