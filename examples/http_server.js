'use strict';

var http      = require('http'),
    websocket = require('..'),
    deflate   = require('permessage-deflate');

var server = http.createServer();

server.on('upgrade', function(request, socket, body) {
  if (!websocket.isWebSocket(request)) return;

  var driver = websocket.http(request, { allowDrafts: true });
  driver.addExtension(deflate);

  driver.on('close', function() { socket.end() });
  socket.on('error', function() {});

  driver.io.write(body);
  socket.pipe(driver.io);
  driver.io.pipe(socket);

  driver.messages.pipe(driver.messages);

  driver.start();
});

server.listen(process.argv[2]);
