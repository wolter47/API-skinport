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
        let succes = false;
        const params = new URLSearchParams({
            app_id: 730,
            market_hash_name: this.cases.join(","),
            currency: "EUR",
        });
        try {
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
        } catch (err) {
            console.error(`Skinport onbereikbaar, sla over:`, err.message);
        }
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
    async postToFlaskAPI(body) {
        const payload = JSON.stringify(body);
        console.log("POST ->", payload);

        try {
            const res = await fetch(`${FLASK_URL}/api/socket`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-scanner-token": process.env.SCANNER_TOKEN,
                },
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
