import 'dotenv/config.js';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import pool from './config/database.js';
import redisClient from './config/redis.js';
import { initializeWebSocketHandlers } from './websocket/handlers.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Database health check
app.get('/api/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT 1');
    res.json({ database: 'connected' });
  } catch (err) {
    res.status(500).json({ database: 'disconnected', error: err.message });
  }
});

// Redis health check
app.get('/api/health/redis', async (req, res) => {
  try {
    await redisClient.ping();
    res.json({ redis: 'connected' });
  } catch (err) {
    res.status(500).json({ redis: 'disconnected', error: err.message });
  }
});

// Routes
import authRoutes from './routes/auth.js';
import contestRoutes from './routes/contests.js';
import rankingRoutes from './routes/rankings.js';

app.use('/api/auth', authRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/rankings', rankingRoutes);

// Initialize WebSocket handlers
initializeWebSocketHandlers(io, redisClient, pool);

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT}`);
  console.log(`📡 WebSocket server ready for connections`);
});
