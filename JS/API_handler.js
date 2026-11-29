import { io } from "socket.io-client";
import parser from "socket.io-msgpack-parser";
import DB_Handler from "./DB_handler.js";
import dotenv from "dotenv";

const dbInstance = new DB_Handler();

dotenv.config({ path: "../.env" });

const SALES_HISTORY_INTERVAL_MS = process.env.SALES_HISTORY_INTERVAL_MS;
const FLASK_URL = process.env.FLASK_URL;
const MAX_QUEUE = 500;
const SEEN_TTL_MS = 60_000;

class API_Handler {
    constructor() {
        this.socket = io("wss://skinport.com", {
            transports: ["websocket"],
            parser,
        });
        this.cases = JSON.parse(process.env.ACCEPTED_ITEMS);
        this.queue = [];
        this.draining = false;
        this.seen = new Map();
        this.dropped = 0;
        this.historyRunning = false;
    }

    startCheckSalesHistory() {
        const run = async () => {
            if (!this.historyRunning) {
                this.historyRunning = true;
                try {
                    await this.checkSalesHistory();
                } catch (err) {
                    console.error("checkSalesHistory faalde:", err.message);
                } finally {
                    this.historyRunning = false;
                }
            }
            setTimeout(run, SALES_HISTORY_INTERVAL_MS);
        };
        setTimeout(run, SALES_HISTORY_INTERVAL_MS);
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
    listenToSaleFeed() {
        console.log("listening to salesfeed..");

        this.socket.on("saleFeed", (result) => {
            if (result.eventType !== "listed") return;

            const now = Date.now();

            for (const sale of result.sales) {
                if (!this.cases.includes(sale.marketHashName)) continue;
                if (this.seen.has(sale.saleId)) continue;

                this.seen.set(sale.saleId, now);

                if (this.queue.length >= MAX_QUEUE) {
                    this.dropped++;
                    continue;
                }

                // Alleen de velden die we nodig hebben. Hierdoor houdt de
                // wachtrij geen referentie naar het hele event-object.
                this.queue.push({
                    market_hash_name: sale.marketHashName,
                    price: sale.salePrice / 100,
                    time: new Date(now).toISOString(),
                    link: `https://skinport.com/nl/item/${sale.url}/${sale.saleId}`,
                });
            }

            this.pruneSeen(now);
            this.drain(); // bewust niet awaiten
        });

        this.socket.emit("saleFeedJoin", {
            currency: "EUR",
            locale: "en",
            appid: 730,
        });
    }

    pruneSeen(now) {
        // Map houdt insertion order aan en de timestamps lopen op,
        // dus we mogen stoppen bij de eerste die nog geldig is.
        for (const [saleId, seenAt] of this.seen) {
            if (now - seenAt <= SEEN_TTL_MS) break;
            this.seen.delete(saleId);
        }
    }

    async drain() {
        if (this.draining) return;
        this.draining = true;
        try {
            while (this.queue.length > 0) {
                await this.postToFlaskAPI(this.queue.shift());
            }
        } finally {
            this.draining = false;
        }
    }
    // async listenToSaleFeed() {
    //     console.log("listening to salesfeed..");
    //     this.socket.on("saleFeed", async (result) => {
    //         if ((result.eventType = "listed")) {
    //             let count = 0;
    //             var prevOutput = "";
    //             var output = "";
    //             for (let i = 0; i < result.sales.length; i++) {
    //                 if (this.cases.includes(result.sales[i].marketHashName)) {
    //                     output =
    //                         `${result.sales[i].marketName} listed for ${
    //                             result.sales[i].salePrice / 100
    //                         }` +
    //                         ` ${result.sales[i].currency} https://skinport.com/nl/item/${result.sales[i].url}/${result.sales[i].saleId}`;

    //                     if ((prevOutput = output)) {
    //                         count++;
    //                     }

    //                     prevOutput = output;
    //                 }
    //             }

    //             const json = {
    //                 market_hash_name: result.sales[0].marketName,
    //                 price: result.sales[0].salePrice / 100,
    //                 time: new Date().toISOString(),
    //                 link: `https://skinport.com/nl/item/${result.sales[0].url}/${result.sales[0].saleId}`,
    //             };

    //             if (count != 0) {
    //                 console.log(count + "x " + output);

    //                 await this.postToFlaskAPI(json);
    //             }
    //         }
    //     });

    //     this.socket.emit("saleFeedJoin", {
    //         currency: "EUR",
    //         locale: "en",
    //         appid: 730,
    //     });
    // }
    async postToFlaskAPI(body) {
        const payload = JSON.stringify(body);
        console.log("POST ->", payload);

        try {
            const res = await fetch(`${FLASK_URL}/api/socket`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: payload,
            });

            if (!res.ok) {
                const text = await res.text();
                console.error(`Flask ${res.status}: ${text}`);
            }

            return res;
        } catch (err) {
            console.error("Flask onbereikbaar:", err.message);
            return null;
        }
    }
}

export default API_Handler;
