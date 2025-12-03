import API_Handler from "./API_handler.js";
import DB_Handler from "./DB_handler.js";

const apiInstance = new API_Handler(Date.now());
const dbInstance = new DB_Handler();

// initialize database connection
await dbInstance.connectDB();

// connect to skinport websocket and listen to sale feed
await apiInstance.webSocketConnect();

// start checking sales history every 40 seconds
console.log("checking sales history");
await apiInstance.startCheckSalesHistory();

await apiInstance.listenToSaleFeed();
