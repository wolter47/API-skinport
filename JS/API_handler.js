import { io } from "socket.io-client";
import parser from "socket.io-msgpack-parser";
import DB_Handler from "./DB_handler.js";
import dotenv from "dotenv";

const dbInstance = new DB_Handler();

dotenv.config({ path: "../.env" });

class API_Handler {
    constructor() {
        this.socket = io("wss://skinport.com", {
            transports: ["websocket"],
            parser,
        });
        this.cases = JSON.parse(process.env.ACCEPTED_ITEMS);
    }

    async startCheckSalesHistory() {
        console.log("checking sales history");
        return new Promise((resolve, reject) => {
            // Run first time after delay
            setTimeout(() => {
                this.checkSalesHistory();
                resolve(); // resolve after first successful run
            }, 40000);

            // Continue every 40 seconds forever
            setInterval(() => {
                this.checkSalesHistory();
            }, 40000);
        });
    }

    async checkSalesHistory() {
        console.log("checking sales history...");
        let succes = false;
        const params = new URLSearchParams({
            app_id: 730,
            market_hash_name: this.cases.join(","),
            currency: "EUR",
        });

        //get skinport data
        (async () => {
            const response = await fetch(
                `https://api.skinport.com/v1/sales/history?${params}`,
                {
                    method: "GET",
                    headers: {
                        "Accept-Encoding": "br",
                    },
                },
            );

            const data = await response.json();
            dbInstance.replaceData(data);
        })();
    }

    async webSocketConnect() {
        return new Promise((resolve, reject) => {
            console.log("Connecting to Skinport...");
            this.socket.on("connect", () => {
                console.log("Connected to Skinport");
                resolve();
            });
        });
    }
    async listenToSaleFeed() {
        console.log("listening to salesfeed..");
        this.socket.on("saleFeed", async (result) => {
            if ((result.eventType = "listed")) {
                let count = 0;
                var prevOutput = "";
                var output = "";
                for (let i = 0; i < result.sales.length; i++) {
                    if (
                        result.sales[i].salePrice / 100 < 5 &&
                        this.cases.includes(result.sales[i].marketHashName)
                    ) {
                        output =
                            `${result.sales[i].marketName} listed for ${
                                result.sales[i].salePrice / 100
                            }` +
                            ` ${result.sales[i].currency} https://skinport.com/nl/item/${result.sales[i].url}/${result.sales[i].saleId}`;

                        if ((prevOutput = output)) {
                            count++;
                        }

                        prevOutput = output;
                    }
                }

                const json = {
                    market_hash_name: result.sales[0].marketName,
                    price: result.sales[0].salePrice / 100,
                    time: new Date().toISOString(),
                    link: `https://skinport.com/nl/item/${result.sales[0].url}/${result.sales[0].saleId}`,
                };

                if (count != 0) {
                    console.log(count + "x " + output);

                    await this.postToFlaskAPI(json);
                }
            }
        });

        this.socket.emit("saleFeedJoin", {
            currency: "EUR",
            locale: "en",
            appid: 730,
        });
    }
    async postToFlaskAPI(body) {
        console.log(body);
        try {
            const res = await fetch(
                "http://host.docker.internal:5000/api/socket",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: body,
                },
            );

            return res;
        } catch (err) {
            return `Flask API is down or unreachable: ${err}`;
        }
    }
}

export default API_Handler;
