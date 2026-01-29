"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlyOfficeClient = void 0;
const ws_1 = __importDefault(require("ws"));
const events_1 = require("events");
/**
 * A client for interacting with the ONLYOFFICE Document Server via WebSocket.
 *
 * NOTE: This implementation currently uses a simplified mock protocol for development and testing purposes,
 * as a running instance of ONLYOFFICE Document Server was not available in the sandbox environment (Docker rate limits).
 *
 * In a production environment, this class should be updated to implement the full ONLYOFFICE WebSocket protocol:
 * 1. Connection: Typically uses SockJS or raw WebSocket at `/7.x.x/doc/.../websocket`.
 * 2. Auth: Initial handshake involves sending a "license" or auth packet.
 * 3. OT (Operational Transformation): Text insertion requires complex `changes` objects
 *    that map to the internal document structure (OpenXML-based).
 */
class OnlyOfficeClient extends events_1.EventEmitter {
    ws = null;
    url;
    isConnected = false;
    docId;
    constructor(url, docId) {
        super();
        this.url = url;
        this.docId = docId;
    }
    connect() {
        return new Promise((resolve, reject) => {
            console.log(`Connecting to ${this.url}...`);
            // TODO: For real ONLYOFFICE, construct the URL with sessionId and other params:
            // const realUrl = `${this.url}/7.3.3-49/doc/${this.docId}/c/${sessionId}/websocket`;
            this.ws = new ws_1.default(this.url);
            this.ws.on('open', () => {
                console.log('WebSocket Open');
                this.isConnected = true;
                // Simulate Authentication
                // TODO: Replace with real auth packet (e.g., sending license info)
                this.send({ type: 'auth', token: 'mock-token', docId: this.docId });
            });
            this.ws.on('message', (data) => {
                try {
                    const msg = JSON.parse(data.toString());
                    this.handleMessage(msg);
                    if (msg.type === 'auth' && msg.status === 'success') {
                        console.log('Authenticated successfully');
                        resolve();
                    }
                }
                catch (e) {
                    console.error('Failed to parse message', e);
                }
            });
            this.ws.on('error', (err) => {
                console.error('WebSocket Error:', err);
                reject(err);
            });
            this.ws.on('close', () => {
                console.log('WebSocket Closed');
                this.isConnected = false;
                this.emit('close');
            });
        });
    }
    insertText(text, pos = 0) {
        if (!this.isConnected)
            throw new Error('Not connected');
        console.log(`Inserting text "${text}" at ${pos}`);
        // TODO: In real ONLYOFFICE OT, 'changes' is a complex object.
        // Example structure for text insertion might look like:
        // {
        //   type: "changes",
        //   changes: [
        //     { type: "text", text: text, pos: pos, ...otherFormatInfo }
        //   ]
        // }
        // The mock server currently accepts this simplified format.
        this.send({
            type: 'changes',
            docId: this.docId,
            changes: [{ type: 'text', text, pos }]
        });
    }
    close() {
        if (this.ws) {
            this.ws.close();
        }
    }
    send(data) {
        if (this.ws && this.isConnected) {
            this.ws.send(JSON.stringify(data));
        }
    }
    handleMessage(msg) {
        this.emit('message', msg);
        if (msg.type === 'ack') {
            console.log('Server acknowledged changes');
        }
    }
}
exports.OnlyOfficeClient = OnlyOfficeClient;
//# sourceMappingURL=client.js.map