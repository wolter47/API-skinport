import API_Handler from "./API_handler.js";
import DB_Handler from "./DB_handler.js";

const apiInstance = new API_Handler(Date.now());
const dbInstance = new DB_Handler();

// initialize database connection
await dbInstance.connectDB();

// connect to skinport websocket and listen to sale feed
await apiInstance.webSocketConnect();

// start checking sales history every 40 seconds
apiInstance.startCheckSalesHistory();

await apiInstance.listenToSaleFeed();

// debug function if the memory starts to act up
// setInterval(() => {
//     const mb = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
//     console.log(
//         `heap ${mb} MB | queue ${apiInstance.queue.length} | seen ${apiInstance.seen.size} | dropped ${apiInstance.dropped}`,
//     );
// }, 10000);
