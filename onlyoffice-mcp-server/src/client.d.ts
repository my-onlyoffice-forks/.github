import { EventEmitter } from 'events';
export interface OnlyOfficeChange {
    type: 'text' | 'delete';
    text?: string;
    pos?: number;
    len?: number;
}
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
export declare class OnlyOfficeClient extends EventEmitter {
    private ws;
    private url;
    private isConnected;
    private docId;
    constructor(url: string, docId: string);
    connect(): Promise<void>;
    insertText(text: string, pos?: number): void;
    close(): void;
    private send;
    private handleMessage;
}
//# sourceMappingURL=client.d.ts.map