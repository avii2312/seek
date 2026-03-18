import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { setupSocket } from './socket';

// Routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import userSkillsRoutes from './routes/user-skills';
import skillRoutes from './routes/skills';
import discoverRoutes from './routes/discover';
import matchRoutes from './routes/matches';
import sessionRoutes from './routes/sessions';
import rewardRoutes from './routes/rewards';
import conversationRoutes from './routes/conversations';
import seedRoutes from './routes/seed';

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:8081',
    'http://10.0.2.2:3000',
    'http://10.0.2.2:3001',
    'exp://localhost:8081',
    process.env.FRONTEND_URL || '*',
  ],
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/users', userSkillsRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/discover', discoverRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/seed', seedRoutes);

// Setup Socket.io
const io = setupSocket(httpServer);

// Make io accessible to routes if needed
app.set('io', io);

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';
httpServer.listen(PORT, HOST, () => {
  console.log(`🚀 Seekho API server running on port ${PORT}`);
  console.log(`📡 Socket.io server running on same port`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  io.close();
  httpServer.close();
  process.exit(0);
});
