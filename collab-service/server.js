require('dotenv').config();
const http = require('http');
const { WebSocketServer } = require('ws');
const { setupWSConnection } = require('y-websocket/bin/utils');

const PORT = process.env.PORT || 1234;

// Create a basic HTTP server — this lets you visit
// http://localhost:1234 to check if the service is running
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Collab service is running');
})
// Attach the WebSocket server to the HTTP server
const wss = new WebSocketServer({ server });

// When a user opens a room, their browser connects here
// setupWSConnection handles all the Yjs sync automatically
wss.on('connection', (ws, req) => {
  setupWSConnection(ws, req, {
    gc: true  // garbage collect old Yjs history to save memory
  });
  console.log('Client connected. Total clients:', wss.clients.size);
});

server.listen(PORT, () => {
  console.log('Collab service running on port ' + PORT);
});
