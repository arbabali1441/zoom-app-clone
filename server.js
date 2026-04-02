import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import path, { dirname } from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { ExpressPeerServer } from 'peer';

import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import meetingRoutes from './routes/meetingRoutes.js';
import User from './models/User.js';
import Meeting from './models/Meeting.js';
import Message from './models/Message.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  debug: process.env.NODE_ENV === 'development'
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", "ws://localhost:3030", "http://localhost:3030", "https://localhost:3030"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  }
}));
app.use(cors());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/vendor', express.static(path.join(__dirname, 'node_modules')));
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.set('view engine', 'ejs');
app.set('views', './views');

// PeerJS Server
const peerServer = ExpressPeerServer(httpServer, {
  debug: true
});
app.use('/peerjs', peerServer);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);

// Web Routes
app.get('/', (req, res) => {
  res.render('index');
});

app.get('/room/:roomId', (req, res) => {
  res.render('room', { roomId: req.params.roomId });
});

app.get('/instant', (req, res) => {
  const roomId = uuidv4();
  res.redirect(`/room/${roomId}`);
});

// Socket.io Connection
const connectedUsers = new Map();
const roomParticipants = new Map();
const waitingUsers = new Map(); // roomId -> [{socketId, userId, userData}]

io.on('connection', (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  // User joins a room
  socket.on('join-room', async (roomId, userId, userData) => {
    const participants = roomParticipants.get(roomId) || [];

    if (participants.length === 0) {
      // First user is host, join directly
      socket.join(roomId);
      connectedUsers.set(socket.id, { userId, roomId, ...userData });
      roomParticipants.set(roomId, [{ socketId: socket.id, userId, ...userData, isHost: true }]);

      // Update meeting in database
      try {
        const meeting = await Meeting.findOne({ meetingId: roomId });
        if (meeting) {
          await meeting.updateOne({
            $push: {
              participants: {
                userId: userId,
                joinedAt: new Date()
              }
            }
          });
        }
      } catch (error) {
        console.error('Error updating meeting:', error);
      }

      socket.emit('joined-room', { isHost: true });
      console.log(`👑 Host joined room ${roomId}`);
    } else {
      // Not first user, add to waiting room
      if (!waitingUsers.has(roomId)) {
        waitingUsers.set(roomId, []);
      }
      waitingUsers.get(roomId).push({ socketId: socket.id, userId, ...userData });

      socket.emit('waiting-room', { message: 'Waiting for host approval' });

      // Notify host of waiting user
      const host = participants.find(p => p.isHost);
      if (host) {
        io.to(host.socketId).emit('user-waiting', { userId, userData });
      }

      console.log(`⏳ User ${userId} waiting in room ${roomId}`);
    }
  });

  // Handle video/screen share stream
  socket.on('stream-data', (data) => {
    socket.to(data.roomId).emit('user-stream', data);
  });

  // Handle mute/unmute
  socket.on('toggle-audio', (data) => {
    socket.to(data.roomId).emit('user-audio-toggled', {
      userId: data.userId,
      isMuted: data.isMuted
    });
  });

  // Handle video on/off
  socket.on('toggle-video', (data) => {
    socket.to(data.roomId).emit('user-video-toggled', {
      userId: data.userId,
      isVideoOff: data.isVideoOff
    });
  });

  // Handle screen share
  socket.on('start-screen-share', (data) => {
    socket.to(data.roomId).emit('user-screen-share-started', {
      userId: data.userId,
      socketId: socket.id
    });
  });

  socket.on('stop-screen-share', (data) => {
    socket.to(data.roomId).emit('user-screen-share-stopped', {
      userId: data.userId
    });
  });

  // Handle messages
  socket.on('send-message', async (data) => {
    try {
      const message = await Message.create({
        meeting: data.roomId,
        sender: data.userId,
        senderName: data.senderName,
        content: data.content,
        messageType: 'text'
      });

      io.to(data.roomId).emit('receive-message', {
        _id: message._id,
        senderName: message.senderName,
        content: message.content,
        createdAt: message.createdAt
      });
    } catch (error) {
      console.error('Error saving message:', error);
      socket.emit('message-error', 'Failed to send message');
    }
  });

  // Handle chat typing indicator
  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user-typing', {
      userId: data.userId,
      senderName: data.senderName
    });
  });

  socket.on('stop-typing', (data) => {
    socket.to(data.roomId).emit('user-stop-typing', {
      userId: data.userId
    });
  });

  // Handle user disconnect
  socket.on('disconnect', async () => {
    const userInfo = connectedUsers.get(socket.id);

    if (userInfo) {
      const { roomId, userId } = userInfo;
      connectedUsers.delete(socket.id);

      if (roomParticipants.has(roomId)) {
        const participants = roomParticipants.get(roomId);
        const index = participants.findIndex(p => p.socketId === socket.id);
        if (index > -1) {
          participants.splice(index, 1);
        }
      }

      io.to(roomId).emit('user-disconnected', {
        userId,
        socketId: socket.id
      });

      // Update meeting in database
      try {
        const meeting = await Meeting.findOne({ meetingId: roomId });
        if (meeting) {
          const participant = meeting.participants.find(p => p.userId.toString() === userId);
          if (participant) {
            participant.leftAt = new Date();
            await meeting.save();
          }
        }
      } catch (error) {
        console.error('Error updating meeting:', error);
      }

      console.log(`❌ User disconnected: ${socket.id} from room ${roomId}`);
    } else {
      // Check if waiting user disconnected
      for (const [roomId, waiters] of waitingUsers.entries()) {
        const index = waiters.findIndex(w => w.socketId === socket.id);
        if (index > -1) {
          waiters.splice(index, 1);
          // Notify host
          const participants = roomParticipants.get(roomId) || [];
          const host = participants.find(p => p.isHost);
          if (host) {
            io.to(host.socketId).emit('waiting-users-update', waiters);
          }
          break;
        }
      }
    }
  });

  // Host approves user
  socket.on('approve-user', (roomId, userId) => {
    const waiters = waitingUsers.get(roomId) || [];
    const waiter = waiters.find(w => w.userId === userId);
    if (waiter) {
      // Remove from waiting
      waitingUsers.set(roomId, waiters.filter(w => w.userId !== userId));

      // Add to room
      const participants = roomParticipants.get(roomId) || [];
      participants.push({ ...waiter, isHost: false });
      roomParticipants.set(roomId, participants);

      connectedUsers.set(waiter.socketId, { userId: waiter.userId, roomId, ...waiter });

      // Join socket to room
      const waiterSocket = io.sockets.sockets.get(waiter.socketId);
      if (waiterSocket) {
        waiterSocket.join(roomId);
        waiterSocket.emit('joined-room', { isHost: false });

        // Notify others
        socket.to(roomId).emit('user-connected', {
          userId: waiter.userId,
          socketId: waiter.socketId,
          userData: waiter
        });

        // Notify joining user about existing users
        waiterSocket.emit('room-users', participants.filter(p => p.socketId !== waiter.socketId));
      }

      // Update meeting in DB
      try {
        const meeting = Meeting.findOne({ meetingId: roomId });
        if (meeting) {
          meeting.updateOne({
            $push: {
              participants: {
                userId: waiter.userId,
                joinedAt: new Date()
              }
            }
          });
        }
      } catch (error) {
        console.error('Error updating meeting:', error);
      }

      console.log(`✅ User ${userId} approved into room ${roomId}`);
    }
  });

  // Host denies user
  socket.on('deny-user', (roomId, userId) => {
    const waiters = waitingUsers.get(roomId) || [];
    const waiter = waiters.find(w => w.userId === userId);
    if (waiter) {
      waitingUsers.set(roomId, waiters.filter(w => w.userId !== userId));

      const waiterSocket = io.sockets.sockets.get(waiter.socketId);
      if (waiterSocket) {
        waiterSocket.emit('access-denied', { message: 'Host denied access to the meeting' });
        waiterSocket.disconnect();
      }

      console.log(`❌ User ${userId} denied access to room ${roomId}`);
    }
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ success: false, message });
});

// Connect to Database (non-blocking)
connectDB().catch(error => {
  console.warn(`⚠️  MongoDB not available: ${error.message}`);
  console.warn('Server will run without database persistence');
});

// Start Server
const PORT = process.env.PORT || 3030;
httpServer.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   🎥 Pro Video Conferencing Platform    ║
  ║   Server running on port ${PORT}          ║
  ║   Environment: ${process.env.NODE_ENV}            ║
  ╚════════════════════════════════════════╝
  `);
});