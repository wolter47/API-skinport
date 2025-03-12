class apiGet {
    constructor(prevTime) {
        this.prevTime = prevTime;
    }
    salesHistory(market_hash_name){
        const params = new URLSearchParams({
            app_id: 730,
            currency: 'EUR',
            market_hash_name: market_hash_name
        });
        
        const time = Date.now();
        if(time - this.prevTime > 37500)
        {
            console.log('inside');
            this.prevTime = time;
            (async () => {
                const response = await fetch(`https://api.skinport.com/v1/sales/history?${params}`, {
                    method: 'GET',
                    headers: {
                        'Accept-Encoding': 'br'
                    }
                });
            
                const data = await response.json();
                console.log(data);
            })();
        }
    }
}

export default apiGet;