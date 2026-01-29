import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';
import { networkInterfaces } from 'os';

function getLocalIp() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = 3000;
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);

      if (parsedUrl.pathname === '/api/get-ip') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ip: getLocalIp() }));
        return;
      }

      await handle(req, res, parsedUrl);

    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    path: '/api/socket_io',
    transports: ['websocket'],
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const userMap = new Map(); // Maps userId -> socketId

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join Room
    socket.on('join-room', (roomId, userId) => {
      socket.join(roomId);
      socket.data.roomId = roomId;
      socket.data.userId = userId;
      userMap.set(userId, socket.id);

      console.log(`User ${userId} joined room ${roomId}`);
      socket.to(roomId).emit('user-connected', userId);
    });

    // Chat Message
    socket.on('send-chat', (message) => {
      const { roomId, userId } = socket.data;
      if (roomId && userId) {
        io.to(roomId).emit('receive-chat', { userId, message });
      }
    });

    // WebRTC Signaling
    socket.on('offer', (payload) => {
      const targetSocketId = userMap.get(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('offer', { sdp: payload.sdp, caller: socket.data.userId });
      }
    });

    socket.on('answer', (payload) => {
      const targetSocketId = userMap.get(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('answer', { sdp: payload.sdp, caller: socket.data.userId });
      }
    });

    socket.on('ice-candidate', (payload) => {
      const targetSocketId = userMap.get(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('ice-candidate', { candidate: payload.candidate, caller: socket.data.userId });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      const { roomId, userId } = socket.data;
      if (userId) {
        userMap.delete(userId);
        if (roomId) {
          socket.to(roomId).emit('user-disconnected', userId);
        }
      }
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Server listening on http://localhost:${port}`);
    console.log(`> To connect from another device, use your local IP address: ${getLocalIp()}`);
  });
});
