import express from 'express';
import { ENV, hasConfiguredKey } from '../config/env.js';
import { getIsMongoConnected } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { isLiveAIConfigured } from '../services/aiService.js';

const router = express.Router();

// GET /api/integrations/status (strictly non-secret provider metadata only)
router.get('/status', authenticateToken, (req, res) => {
  const mongoConnected = getIsMongoConnected();
  const liveGemini = isLiveAIConfigured();
  const youtubeKey = hasConfiguredKey(ENV.YOUTUBE_API_KEY);
  const githubToken = hasConfiguredKey(ENV.GITHUB_TOKEN);
  const tavilyKey = hasConfiguredKey(ENV.TAVILY_API_KEY);

  const integrations = [
    {
      id: 'gemini',
      name: ENV.GEMINI_MODEL ? `Google Gemini (${ENV.GEMINI_MODEL})` : 'Google Gemini AI',
      category: 'Generative AI Engine',
      status: liveGemini ? 'Configured (Active)' : 'Fallback Active',
      statusTone: liveGemini ? 'emerald' : 'amber',
      description: liveGemini
        ? 'GEMINI_API_KEY is configured on the backend. Live generative mentor queries run server-side with automatic fallback to the Adaptive Career Engine on timeouts.'
        : 'GEMINI_API_KEY is not configured on the server; Pathora runs cleanly on its deterministic Adaptive Career Engine.',
      privacyNote: 'Receives only scoped educational profile, skill gaps, and chat prompt (never passwords, emails, or JWTs).',
      adminEnvVar: 'GEMINI_API_KEY'
    },
    {
      id: 'database',
      name: mongoConnected ? 'MongoDB Atlas Persistence' : 'Local FileStore Persistence',
      category: 'Primary Database',
      status: mongoConnected ? 'Connected' : 'Local Demo Store',
      statusTone: mongoConnected ? 'emerald' : 'blue',
      description: mongoConnected
        ? 'Connected to persistent MongoDB cluster across 10 user-scoped indexed collections.'
        : 'Running against local JSON FileStore (development/evaluation only; production fails fast without MONGODB_URI).',
      privacyNote: 'All saved roadmaps, resources, projects, missions, and chats are strictly isolated by authenticated userId.',
      adminEnvVar: 'MONGODB_URI'
    },
    {
      id: 'github',
      name: 'GitHub Public Repository Search',
      category: 'Open-Source Discovery',
      status: githubToken ? 'Connected (Token)' : 'Available (Public API)',
      statusTone: 'emerald',
      description: githubToken
        ? 'Authenticated server queries to GitHub REST API with elevated quota.'
        : 'Using unauthenticated public GitHub Search REST API (cached server-side; optional GITHUB_TOKEN raises rate limits).',
      privacyNote: 'Sends only technology/topic keywords — zero student identity leaves the server.',
      adminEnvVar: 'GITHUB_TOKEN (optional)'
    },
    {
      id: 'youtube',
      name: 'YouTube Data API v3',
      category: 'Video & Playlist Discovery',
      status: youtubeKey ? 'Connected' : 'Not configured',
      statusTone: youtubeKey ? 'emerald' : 'stone',
      description: youtubeKey
        ? 'Live educational video and playlist search active via YouTube Data API v3.'
        : 'YOUTUBE_API_KEY is not set; Learning Hub serves curated open channels and direct YouTube search links without scraping.',
      privacyNote: 'Sends only skill/topic queries server-side when enabled.',
      adminEnvVar: 'YOUTUBE_API_KEY'
    },
    {
      id: 'web-research',
      name: 'Web Search Research Provider (Tavily)',
      category: 'AI Resource Research',
      status: tavilyKey ? 'Connected' : 'Not configured',
      statusTone: tavilyKey ? 'emerald' : 'stone',
      description: tavilyKey
        ? 'Live web retrieval active for Learning Hub AI Research, clearly separating retrieved source facts from AI summaries.'
        : 'TAVILY_API_KEY is not set; Research falls back cleanly to curated official docs, live GitHub search, and direct search links.',
      privacyNote: 'Queries never contain personal student account identifiers.',
      adminEnvVar: 'TAVILY_API_KEY'
    },
    {
      id: 'opportunities',
      name: 'Opportunity Finder (Remotive + Portals)',
      category: 'Jobs, Internships & Hackathons',
      status: 'Available',
      statusTone: 'emerald',
      description: 'Fetches live remote engineering listings via Remotive public API alongside parameterized external portal links for internships, hackathons, and scholarships.',
      privacyNote: 'All outbound links open on external websites verified for safe HTTP/HTTPS schemes.',
      adminEnvVar: 'None required'
    }
  ];

  res.json({
    success: true,
    environment: ENV.NODE_ENV,
    integrations
  });
});

export default router;
