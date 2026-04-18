import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';
import { networkInterfaces } from 'os';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

function getLocalIp() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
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
const projectDir = dirname(fileURLToPath(import.meta.url));
const app = next({ dev, dir: projectDir });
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
    transports: ['websocket', 'polling'],
    maxHttpBufferSize: 10 * 1024 * 1024,
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  const userMap = new Map(); // userId -> socketId
  const meetingState = new Map(); // meetingId -> { adminUserId, breakoutRooms[] }

  const getMeetingState = (meetingId) => {
    if (!meetingState.has(meetingId)) {
      meetingState.set(meetingId, { adminUserId: null, breakoutRooms: [] });
    }
    return meetingState.get(meetingId);
  };

  const broadcastBreakoutState = (meetingId) => {
    const state = getMeetingState(meetingId);
    io.to(`meeting:${meetingId}`).emit('breakout-rooms-updated', state.breakoutRooms);
  };
  const broadcastAdminState = (meetingId) => {
    const state = getMeetingState(meetingId);
    io.to(`meeting:${meetingId}`).emit('meeting-admin-updated', { adminUserId: state.adminUserId });
  };

  const removeUserFromBreakoutRooms = (meetingId, userId) => {
    const state = getMeetingState(meetingId);
    state.breakoutRooms = state.breakoutRooms.map((room) => ({
      ...room,
      participants: room.participants.filter((id) => id !== userId),
    }));
  };

  const isMeetingAdmin = (socket, meetingId) => {
    const state = getMeetingState(meetingId);
    return state.adminUserId === socket.data.userId;
  };

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join-room', (roomId, userId, userEmail, meetingIdFromClient) => {
      if (!roomId || !userId) return;

      const meetingId = meetingIdFromClient || roomId;
      const prevRoomId = socket.data.roomId;
      const prevMeetingId = socket.data.meetingId;

      if (prevRoomId && prevRoomId !== roomId) {
        socket.leave(prevRoomId);
        socket.to(prevRoomId).emit('user-disconnected', userId);
      }

      socket.join(roomId);
      socket.join(`meeting:${meetingId}`);
      socket.data.roomId = roomId;
      socket.data.userId = userId;
      socket.data.userEmail = userEmail;
      socket.data.meetingId = meetingId;
      userMap.set(userId, socket.id);

      const state = getMeetingState(meetingId);
      if (!state.adminUserId) {
        state.adminUserId = userId;
      }

      removeUserFromBreakoutRooms(meetingId, userId);
      if (roomId !== meetingId) {
        const room = state.breakoutRooms.find((r) => r.id === roomId);
        if (room) {
          room.participants = Array.from(new Set([...room.participants, userId]));
        }
      }

      if (prevMeetingId && prevMeetingId !== meetingId) {
        socket.leave(`meeting:${prevMeetingId}`);
      }

      console.log(`User ${userId} (${userEmail}) joined room ${roomId} in meeting ${meetingId}`);
      socket.to(roomId).emit('user-connected', userId, userEmail);
      const roomSocketIds = io.sockets.adapter.rooms.get(roomId) || new Set();
      const roomUsers = Array.from(roomSocketIds)
        .map((socketId) => io.sockets.sockets.get(socketId))
        .filter(Boolean)
        .map((roomSocket) => ({
          userId: roomSocket.data?.userId,
          userEmail: roomSocket.data?.userEmail || '',
        }))
        .filter((roomUser) => roomUser.userId);
      socket.emit('room-users', roomUsers);
      socket.emit('breakout-rooms-updated', state.breakoutRooms);
      broadcastAdminState(meetingId);
      broadcastBreakoutState(meetingId);
    });

    socket.on('camera-status-changed', ({ cameraOn }) => {
      const { meetingId, userId } = socket.data;
      if (!meetingId || !userId || typeof cameraOn !== 'boolean') return;
      io.to(`meeting:${meetingId}`).emit('participant-camera-status', { userId, cameraOn });
    });

    socket.on('send-chat', (message) => {
      const { roomId, userId } = socket.data;
      if (roomId && userId) {
        io.to(roomId).emit('receive-chat', message);
      }
    });

    socket.on('edit-chat', ({ messageId, newText }) => {
      const { roomId } = socket.data;
      if (roomId && messageId && typeof newText === 'string') {
        io.to(roomId).emit('message-edited', { messageId, newText });
      }
    });

    socket.on('delete-chat', ({ messageId }) => {
      const { roomId } = socket.data;
      if (roomId && messageId) {
        io.to(roomId).emit('message-deleted', { messageId });
      }
    });

    socket.on('update-profile', ({ userId, name, email }) => {
      const { roomId } = socket.data;
      if (roomId && userId) {
        io.to(roomId).emit('profile-updated', { userId, name, email });
      }
    });

    socket.on('invite-to-room', ({ target, roomId, roomName }) => {
      const targetSocketId = userMap.get(target);
      if (targetSocketId && roomId) {
        io.to(targetSocketId).emit('room-invite', { roomId, roomName });
      }
    });

    socket.on('breakout-create-room', ({ roomId, roomName }) => {
      const { meetingId } = socket.data;
      if (!meetingId || !roomId || !roomName) return;
      if (!isMeetingAdmin(socket, meetingId)) return;

      const state = getMeetingState(meetingId);
      const alreadyExists = state.breakoutRooms.some((room) => room.id === roomId);
      if (!alreadyExists && state.breakoutRooms.length < 10) {
        state.breakoutRooms.push({ id: roomId, name: roomName, participants: [] });
        broadcastBreakoutState(meetingId);
      }
    });

    socket.on('breakout-delete-room', ({ roomId }) => {
      const { meetingId } = socket.data;
      if (!meetingId || !roomId) return;
      if (!isMeetingAdmin(socket, meetingId)) return;

      const state = getMeetingState(meetingId);
      state.breakoutRooms = state.breakoutRooms.filter((room) => room.id !== roomId);
      broadcastBreakoutState(meetingId);
    });

    socket.on('breakout-assign-participants', ({ roomId, participantIds }) => {
      const { meetingId } = socket.data;
      if (!meetingId || !roomId || !Array.isArray(participantIds)) return;
      if (!isMeetingAdmin(socket, meetingId)) return;

      const state = getMeetingState(meetingId);
      const targetRoom = state.breakoutRooms.find((room) => room.id === roomId);
      if (!targetRoom) return;

      const ids = Array.from(new Set(participantIds.filter(Boolean)));

      ids.forEach((participantId) => {
        const targetSocketId = userMap.get(participantId);
        if (targetSocketId) {
          io.to(targetSocketId).emit('room-invite', { roomId, roomName: targetRoom.name });
        }
      });
    });

    const resolveTargetInSameRoom = (targetUserId) => {
      const targetSocketId = userMap.get(targetUserId);
      if (!targetSocketId) return null;
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      if (!targetSocket) return null;
      if (!socket.data?.roomId || socket.data.roomId !== targetSocket.data?.roomId) return null;
      return targetSocketId;
    };

    socket.on('offer', (payload) => {
      const targetSocketId = resolveTargetInSameRoom(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('offer', { sdp: payload.sdp, caller: socket.data.userId });
      }
    });

    socket.on('answer', (payload) => {
      const targetSocketId = resolveTargetInSameRoom(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('answer', { sdp: payload.sdp, caller: socket.data.userId });
      }
    });

    socket.on('ice-candidate', (payload) => {
      const targetSocketId = resolveTargetInSameRoom(payload.target);
      if (targetSocketId) {
        io.to(targetSocketId).emit('ice-candidate', {
          candidate: payload.candidate,
          caller: socket.data.userId,
        });
      }
    });

    socket.on('disconnect', () => {
      const { roomId, meetingId, userId } = socket.data;
      if (!userId) return;

      userMap.delete(userId);

      if (roomId) {
        socket.to(roomId).emit('user-disconnected', userId);
      }

      if (meetingId) {
        const state = getMeetingState(meetingId);
        removeUserFromBreakoutRooms(meetingId, userId);

        if (state.adminUserId === userId) {
          const nextAdmin = Array.from(io.sockets.sockets.values()).find(
            (s) => s.id !== socket.id && s.data.meetingId === meetingId
          );
          state.adminUserId = nextAdmin?.data?.userId || null;
        }

        broadcastAdminState(meetingId);
        broadcastBreakoutState(meetingId);
      }
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Server listening on http://localhost:${port}`);
    console.log(`> To connect from another device, use your local IP address: ${getLocalIp()}`);
  });
});
