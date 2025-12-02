import { io } from "socket.io-client";
import parser from "socket.io-msgpack-parser";
import DB_Handler from "./DB_handler.js";

const dbInstance = new DB_Handler();

class API_Handler {
    constructor() {
        this.socket = io("wss://skinport.com", {
            transports: ["websocket"],
            parser,
        });
        this.cases = [
            "Gallery Case",
            "Kilowatt Case",
            "Revolution Case",
            "Recoil Case",
            "Dreams & Nightmares Case",
            "Fracture Case",
            "Snakebite Case",
            "Fever Case",
            "Clutch Case",
            "Prisma Case",
            "Horizon Case",
            "Winter Offensive Weapon Case",
            "Gamma Case",
            "Spectrum Case",
            "Glove Case",
            "CS:GO Weapon Case",
            "Operation Hydra Case",
        ];
    }
    async checkSalesHistory() {
        setInterval(() => {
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
                    }
                );

                const data = await response.json();
                dbInstance.replaceData(data);
            })();
        }, 40000);
    }

    async webSocketConnect() {
        console.log("Connecting to Skinport...");
        this.socket.on("connect", () => {
            console.log("Connected to Skinport");
        });
    }
    async listenToSaleFeed() {
        // Listen to the Sale Feed
        this.socket.on("saleFeed", (result) => {
            if ((result.eventType = "listed")) {
                let count = 0;
                var prevOutput = "";
                var output = "";
                for (let i = 0; i < result.sales.length; i++) {
                    if (
                        result.sales[i].salePrice / 100 < 5 &&
                        result.sales[i].category == "Container"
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
                if (count != 0) {
                    console.log(count + "x " + output);
                }
            }
        });

        this.socket.emit("saleFeedJoin", {
            currency: "EUR",
            locale: "en",
            appid: 730,
        });
    }
}

export default API_Handler;
