import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ENV, getAllowedOrigins } from './config/env.js';
import { connectDB, closeDB, getIsMongoConnected } from './config/db.js';
import { securityHeaders, sanitizeInputs } from './middleware/security.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { isLiveAIConfigured } from './services/aiService.js';
import { redactSecrets } from './utils/validators.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import missionRoutes from './routes/missionRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import learningHubRoutes from './routes/learningHubRoutes.js';
import integrationsRoutes from './routes/integrationsRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');
const CLIENT_DIR = path.resolve(__dirname, '../../client');

export function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin/server requests without Origin header
        if (!origin) return callback(null, true);
        const cleanOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(cleanOrigin)) {
          return callback(null, true);
        }
        if (!ENV.IS_PRODUCTION && allowedOrigins.length === 0) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '50kb' }));
  app.use(sanitizeInputs);
  app.use('/api', apiLimiter);

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/career', careerRoutes);
  app.use('/api/roadmap', roadmapRoutes);
  app.use('/api/mission', missionRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/progress', progressRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/learning-hub', learningHubRoutes);
  app.use('/api/integrations', integrationsRoutes);

  // System Health Check & AI Mode Status
  app.get('/api/health', (req, res) => {
    const mongoReady = getIsMongoConnected();
    res.json({
      status: 'online',
      product: 'PATHORA — AI Career Navigator',
      version: '1.2.0',
      environment: ENV.NODE_ENV,
      storageMode: mongoReady ? 'mongodb' : 'filestore',
      isLiveAI: isLiveAIConfigured(),
      aiMode: isLiveAIConfigured() ? (ENV.GEMINI_MODEL || 'Google Gemini AI') : 'Adaptive Demo Engine',
      timestamp: new Date().toISOString()
    });
  });

  // Explicit 404 for unmatched API routes so they don't fall back to SPA HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
  });

  // Serve compiled frontend build when present
  const activeStaticDir = fs.existsSync(path.join(CLIENT_DIST, 'index.html'))
    ? CLIENT_DIST
    : CLIENT_DIR;

  app.use(express.static(activeStaticDir));

  // SPA Fallback for non-API routes (client-side router renders 404 for unknown paths)
  app.get('*', (req, res) => {
    res.sendFile(path.join(activeStaticDir, 'index.html'));
  });

  // Centralized error handler (no stack leaks)
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ success: false, message: 'Invalid JSON request payload' });
    }
    if (err.message === 'Origin not allowed by CORS policy') {
      return res.status(403).json({ success: false, message: 'CORS policy: origin not allowed' });
    }
    console.error('Unhandled server error:', redactSecrets(err.message));
    res.status(500).json({ success: false, message: 'Internal server error' });
  });

  return { app, activeStaticDir };
}

export async function startServer() {
  const mongoConnected = await connectDB();
  const { app, activeStaticDir } = createApp();

  const server = app.listen(ENV.PORT, () => {
    console.log(`PATHORA Server listening on http://localhost:${ENV.PORT}`);
    console.log(`Storage Mode: ${mongoConnected ? 'MongoDB Atlas' : 'Local FileStore (dev/demo)'}`);
    console.log(`Serving static client from: ${activeStaticDir}`);
    console.log(`AI Mode: ${isLiveAIConfigured() ? 'Live Gemini API' : 'Adaptive Demo Engine'}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received: closing HTTP server and database connections...`);
    server.close(async () => {
      await closeDB();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer();
}
