

const { io } = require("socket.io-client");
const parser = require("socket.io-msgpack-parser");

const socket = io('wss://skinport.com', {
  transports: ['websocket'],
  parser,  
});

// Listen to the Sale Feed
socket.on('saleFeed', (result) => {
    console.log(result);
});

// Join Sale Feed with paramters.
socket.emit('saleFeedJoin', {currency: 'EUR', locale: 'en', appid: 730})