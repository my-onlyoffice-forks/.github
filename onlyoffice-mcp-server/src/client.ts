import { io, Socket } from 'socket.io-client';
import { EventEmitter } from 'events';

export interface OnlyOfficeChange {
    type: 'text' | 'delete';
    text?: string;
    pos?: number;
    len?: number;
}

/**
 * A client for interacting with the ONLYOFFICE Document Server via Socket.IO.
 *
 * Implements the protocol found in `sdkjs/common/docscoapi.js`.
 */
export class OnlyOfficeClient extends EventEmitter {
    private socket: Socket | null = null;
    private baseUrl: string;
    private isConnected: boolean = false;
    private docId: string;
    private user: any;

    constructor(baseUrl: string, docId: string) {
        super();
        this.baseUrl = baseUrl; // e.g., http://localhost:8080
        this.docId = docId;
        this.user = {
            id: 'mcp-user-1',
            username: 'MCP Agent',
            firstname: 'MCP',
            lastname: 'Agent',
            indexUser: 0
        };
    }

    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            const path = `/doc/${this.docId}/c`;
            console.log(`Connecting to ${this.baseUrl} with path ${path}...`);

            this.socket = io(this.baseUrl, {
                path: path,
                transports: ['websocket', 'polling'],
                reconnectionAttempts: 5
            });

            this.socket.on('connect', () => {
                console.log('Socket.IO Connected');
                this.isConnected = true;
                this.authenticate();
            });

            this.socket.on('message', (data: any) => {
                this.handleMessage(data);
                // Check for auth success signal (ONLYOFFICE sends 'auth' packet back with result: 1)
                if (data.type === 'auth' && data.result === 1) {
                    console.log('Authenticated successfully (Server verified)');
                    resolve();
                }
            });

            this.socket.on('connect_error', (err) => {
                console.error('Socket.IO Connection Error:', err);
                reject(err);
            });

            this.socket.on('disconnect', (reason) => {
                console.log('Socket.IO Disconnected:', reason);
                this.isConnected = false;
                this.emit('close');
            });
        });
    }

    private authenticate() {
        if (!this.socket) return;

        // Protocol derived from getAuthCommand in docscoapi.js
        const authPacket = {
            type: 'auth',
            docid: this.docId,
            token: 'mock-token', // In real scenario, this would be a JWT
            user: this.user,
            editorType: 0, // Word
            lastOtherSaveTime: -1,
            sessionId: null,
            sessionTimeConnect: null,
            sessionTimeIdle: 0,
            documentFormatSave: 0,
            isCloseCoAuthoring: false,
            // Additional fields typically sent by client
            time: Date.now()
        };

        console.log('Sending Auth Packet...');
        this.socket.emit('message', authPacket);
    }

    insertText(text: string, pos: number = 0) {
        if (!this.isConnected || !this.socket) throw new Error('Not connected');

        console.log(`Inserting text "${text}" at ${pos}`);

        // Protocol derived from saveChanges in docscoapi.js
        // NOTE: Real OT changes are binary or complex JSON.
        // We are sending a simplified JSON structure that our Mock Server will accept,
        // but wrapping it in the correct "saveChanges" envelope.

        const changes = JSON.stringify([{ type: 'text', text, pos }]);

        const savePacket = {
            type: 'saveChanges',
            changes: changes,
            startSaveChanges: true,
            endSaveChanges: true,
            isCoAuthoring: true,
            isExcel: false,
            deleteIndex: 0, // Need to track this in real app
            excelAdditionalInfo: null,
            unlock: true,
            releaseLocks: false,
            reSave: false
        };

        this.socket.emit('message', savePacket);
    }

    close() {
        if (this.socket) {
            this.socket.close();
        }
    }

    private handleMessage(msg: any) {
        // ONLYOFFICE sends messages wrapped in { type: '...', ... }
        this.emit('message', msg);
        if (msg.type === 'saveChanges') {
            console.log('Server acknowledged saveChanges');
        }
    }
}
