const { io } = require("socket.io-client");
const parser = require("socket.io-msgpack-parser");

const socket = io('wss://skinport.com', {
  transports: ['websocket'],
  parser,  
});

// Listen to the Sale Feed
socket.on('saleFeed', (result) => {
    if (result.eventType = 'listed')
    {
        for (let i = 0; i < result.sales.length; i++)
        {
            //console.log(result);
            if(result.sales[i].salePrice/100 < 5)
            {
                console.log(result.sales[i].marketName + " listed for " + result.sales[i].salePrice/100 + " " + result.sales[i].currency +" "+result.sales[i].saleId );
            }
        };
    }
});

// Join Sale Feed with paramters.
socket.emit('saleFeedJoin', {currency: 'EUR', locale: 'en', appid: 730})