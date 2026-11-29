import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter, discoveryLimiter } from '../middleware/rateLimit.js';
import { getSkillGapAnalysis } from '../services/aiService.js';
import {
  getPersonalizedLearningHub,
  searchYouTubeResources,
  searchGitHubRepos,
  researchLearningTopic,
  findOpportunities
} from '../services/ecosystemService.js';
import { clampString, whitelistResourcePayload } from '../utils/validators.js';

const router = express.Router();

// GET /api/learning-hub/feed
router.get('/feed', authenticateToken, async (req, res) => {
  try {
    const [profileData, roadmap, savedResources, recentResources] = await Promise.all([
      Storage.getProfile(req.user.id),
      Storage.getRoadmap(req.user.id),
      Storage.getSavedResources(req.user.id),
      Storage.getRecentResources(req.user.id)
    ]);
    const profile = profileData || {};
    const targetCareer =
      profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';

    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const hub = getPersonalizedLearningHub({
      profile,
      skillGap,
      roadmap,
      savedResources,
      recentResources,
      query: clampString(req.query.q, 80),
      category: clampString(req.query.category, 60) || 'All',
      difficulty: clampString(req.query.difficulty, 30) || 'All',
      platform: clampString(req.query.platform, 50) || 'All'
    });

    res.json({ success: true, ...hub });
  } catch (err) {
    console.error('Learning Hub feed error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load Learning Hub feed' });
  }
});

// GET /api/learning-hub/youtube
router.get('/youtube', authenticateToken, discoveryLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const query = clampString(req.query.q, 120);
    const skill = clampString(req.query.skill, 60);
    const data = await searchYouTubeResources({
      query,
      skill,
      targetCareer: profile.targetCareer || 'Full Stack Developer'
    });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('YouTube discovery error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to search YouTube educational resources' });
  }
});

// GET /api/learning-hub/github
router.get('/github', authenticateToken, discoveryLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const query = clampString(req.query.q, 100);
    const skill = clampString(req.query.skill, 60);
    const difficulty = clampString(req.query.difficulty, 30) || 'All';
    const data = await searchGitHubRepos({
      query,
      skill,
      targetCareer: profile.targetCareer || 'Full Stack Developer',
      difficulty
    });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('GitHub discovery error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve GitHub repositories' });
  }
});

// POST /api/learning-hub/research
router.post('/research', authenticateToken, discoveryLimiter, aiLimiter, async (req, res) => {
  try {
    const query = clampString(req.body.query, 200);
    if (!query || query.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter a specific learning or career question.' });
    }

    const profile = (await Storage.getProfile(req.user.id)) || {};
    const targetCareer =
      profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';
    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const data = await researchLearningTopic({ query, profile, skillGap });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('Resource research error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to complete resource research query' });
  }
});

// GET /api/learning-hub/opportunities
router.get('/opportunities', authenticateToken, discoveryLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const data = await findOpportunities({
      career: clampString(req.query.career, 80) || profile.targetCareer || 'Software Engineer',
      skill: clampString(req.query.skill, 60),
      location: clampString(req.query.location, 60),
      workMode: clampString(req.query.workMode, 30) || 'All',
      type: clampString(req.query.type, 40) || 'All',
      experienceLevel: clampString(req.query.experienceLevel, 40) || 'All'
    });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('Opportunity finder error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve opportunities' });
  }
});

// POST /api/learning-hub/save
router.post('/save', authenticateToken, async (req, res) => {
  try {
    const cleanResource = whitelistResourcePayload(req.body);
    if (!cleanResource) {
      return res.status(400).json({ success: false, message: 'Invalid resource payload or unsafe URL' });
    }
    const saved = await Storage.saveResource(req.user.id, cleanResource);
    res.status(201).json({ success: true, resource: saved });
  } catch (err) {
    console.error('Save resource error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to save resource' });
  }
});

// POST /api/learning-hub/saved/:resourceId/toggle
router.post('/saved/:resourceId/toggle', authenticateToken, async (req, res) => {
  try {
    const resourceId = clampString(req.params.resourceId, 90);
    if (!resourceId) {
      return res.status(400).json({ success: false, message: 'Invalid resource identifier' });
    }
    const updated = await Storage.toggleResourceCompleted(req.user.id, resourceId);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Saved resource not found' });
    }
    res.json({ success: true, resource: updated });
  } catch (err) {
    console.error('Toggle resource error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update resource completion' });
  }
});

// DELETE /api/learning-hub/saved/:resourceId
router.delete('/saved/:resourceId', authenticateToken, async (req, res) => {
  try {
    const resourceId = clampString(req.params.resourceId, 90);
    if (!resourceId) {
      return res.status(400).json({ success: false, message: 'Invalid resource identifier' });
    }
    await Storage.removeSavedResource(req.user.id, resourceId);
    res.json({ success: true, message: 'Resource removed from Learning Hub' });
  } catch (err) {
    console.error('Delete resource error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to remove saved resource' });
  }
});

// POST /api/learning-hub/saved/:resourceId/add-to-roadmap
router.post('/saved/:resourceId/add-to-roadmap', authenticateToken, async (req, res) => {
  try {
    const cleanResource = whitelistResourcePayload({ ...req.body, id: req.params.resourceId });
    if (!cleanResource) {
      return res.status(400).json({ success: false, message: 'Valid resource details with safe HTTP/HTTPS URL required' });
    }

    const result = await Storage.addResourceToRoadmap(req.user.id, cleanResource);
    if (!result) {
      return res.status(400).json({
        success: false,
        message: 'Select a target career and generate your roadmap before adding resources to it.'
      });
    }
    res.json({
      success: true,
      message: 'Added learning resource to Week 1 of your active Roadmap.',
      savedResource: result.savedResource,
      roadmap: result.roadmap
    });
  } catch (err) {
    console.error('Add resource to roadmap error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to attach resource to roadmap' });
  }
});

// POST /api/learning-hub/view
router.post('/view', authenticateToken, async (req, res) => {
  try {
    const cleanResource = whitelistResourcePayload(req.body);
    if (!cleanResource) {
      return res.status(400).json({ success: false, message: 'Invalid resource payload' });
    }
    const recent = await Storage.recordResourceView(req.user.id, cleanResource);
    res.json({ success: true, recentResources: recent });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to record resource view' });
  }
});

export default router;
