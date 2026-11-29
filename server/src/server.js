import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { isLiveAIConfigured } from './services/aiService.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import missionRoutes from './routes/missionRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import progressRoutes from './routes/progressRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');
const CLIENT_DIR = path.resolve(__dirname, '../../client');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/mission', missionRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/progress', progressRoutes);

// System Health Check & AI Mode Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    product: 'PATHORA — AI Career Navigator',
    version: '1.1.0',
    isLiveAI: isLiveAIConfigured(),
    aiMode: isLiveAIConfigured() ? 'Gemini 2.0 Flash' : 'Demo Mode (Career Adaptive Engine)',
    timestamp: new Date().toISOString()
  });
});

// Serve compiled frontend build when present
const activeStaticDir = fs.existsSync(path.join(CLIENT_DIST, 'index.html'))
  ? CLIENT_DIST
  : CLIENT_DIR;

app.use(express.static(activeStaticDir));

// SPA Fallback for non-API routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(activeStaticDir, 'index.html'));
});

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`PATHORA Server listening on http://localhost:${PORT}`);
    console.log(`Serving static client from: ${activeStaticDir}`);
    console.log(`AI Mode: ${isLiveAIConfigured() ? 'Live Gemini API' : 'Demo Mode'}`);
  });
}

startServer();
