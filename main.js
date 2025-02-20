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
        count = 0;
        prevOutput = "";
        output = "";
        for (let i = 0; i < result.sales.length; i++)
        {
            if(result.sales[i].salePrice/100 < 5 && result.sales[i].category == "Container")
            {
                var output = `${result.sales[i].marketName} listed for ${result.sales[i].salePrice/100}`+
                ` ${result.sales[i].currency} https://skinport.com/nl/item/${result.sales[i].url}/${result.sales[i].saleId}`;

                if(prevOutput = output)
                {
                    count ++;
                }

                prevOutput = output;
            }
        };
        if(count  != 0)
        {
            console.log(count +"x "+ output);
        }
    }
});

// Join Sale Feed with paramters.
socket.emit('saleFeedJoin', {currency: 'EUR', locale: 'en', appid: 730})