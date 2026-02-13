import { Server } from 'socket.io';
import { createServer } from 'http';

const port = 8080;
const httpServer = createServer();
// We bind to the specific path that the client will request for 'doc123'
const DOC_ID = "doc123";
const PATH = `/doc/${DOC_ID}/c`;

const io = new Server(httpServer, {
  path: PATH,
  cors: { origin: "*" }
});

console.log(`Mock Document Server (Socket.IO) started on port ${port} with path ${PATH}`);

io.on('connection', (socket) => {
    console.log('Client connected to Mock Server');

    socket.on('message', (data) => {
        console.log('Received:', data);

        if (data.type === 'auth') {
             // Respond with auth success
             // ONLYOFFICE sends back the same type 'auth' with result 1
             socket.send({ type: 'auth', result: 1 });
        }
        else if (data.type === 'saveChanges') {
            console.log('Handling saveChanges...');
            socket.send({ type: 'saveChanges', status: 'ok' });
        }
    });
});

httpServer.listen(port);
