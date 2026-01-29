"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const port = 8080;
const wss = new ws_1.WebSocketServer({ port });
console.log(`Mock Document Server started on port ${port}`);
// Simple in-memory document state
let documentContent = "";
wss.on('connection', (ws) => {
    console.log('Client connected');
    ws.on('message', (message) => {
        const msgStr = message.toString();
        console.log('Received:', msgStr);
        try {
            const msg = JSON.parse(msgStr);
            if (msg.type === 'auth') {
                ws.send(JSON.stringify({ type: 'auth', status: 'success' }));
            }
            else if (msg.type === 'changes') {
                // Apply changes (naive implementation)
                if (msg.changes && Array.isArray(msg.changes)) {
                    msg.changes.forEach((change) => {
                        if (change.type === 'text') {
                            documentContent += change.text; // Just append for now or use pos
                            console.log(`Document updated: "${documentContent}"`);
                        }
                    });
                }
                ws.send(JSON.stringify({ type: 'ack' }));
            }
        }
        catch (e) {
            console.error('Error parsing JSON:', e);
        }
    });
});
//# sourceMappingURL=mock-server.js.map