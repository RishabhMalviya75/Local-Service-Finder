import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { config } from './config.js';
import authRoutes from './routes/authRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { initSocketHandlers } from './socket/socketHandler.js';

const app = express();
const server = http.createServer(app);

// Enable CORS for Vite frontend
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Root endpoint for browser & status check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Local Service Finder Backend API & Socket.io Server',
    health: '/api/v1/health',
    frontendUrl: 'http://localhost:3000'
  });
});

// Socket.io initialization
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Attach io to app for access in REST routes
app.set('io', io);
initSocketHandlers(io);

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/providers', providerRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/admin', adminRoutes);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Local Service Finder REST API & Socket Server'
  });
});

server.listen(config.port, () => {
  console.log(`🚀 Local Service Finder Server running on http://localhost:${config.port}`);
  console.log(`⚡ Socket.io real-time engine attached`);
});
