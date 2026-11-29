import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { getCareerRecommendations, getSkillGapAnalysis } from '../services/aiService.js';
import { clampString, sanitizeSkillsArray } from '../utils/validators.js';

const router = express.Router();

// GET /api/career/recommendations
router.get('/recommendations', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {
      education: 'Undergraduate',
      degree: 'B.Tech / B.S.',
      branch: 'Computer Science',
      interests: ['Web Development', 'AI/ML'],
      skills: []
    };

    const result = await getCareerRecommendations(profile);
    res.json({
      success: true,
      ...result
    });
  } catch (err) {
    console.error('Career recommendations error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve career recommendations' });
  }
});

// POST /api/career/skill-gap
router.post('/skill-gap', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const requestedCareer = clampString(req.body.targetCareer, 80);
    const targetCareer = requestedCareer || profile.targetCareer || 'Full Stack Developer';
    const userSkills = Array.isArray(req.body.skills) ? sanitizeSkillsArray(req.body.skills) : (profile.skills || []);

    const analysis = await getSkillGapAnalysis(targetCareer, userSkills);
    res.json({
      success: true,
      ...analysis
    });
  } catch (err) {
    console.error('Skill gap analysis error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to perform skill gap analysis' });
  }
});

// POST /api/career/select
router.post('/select', authenticateToken, async (req, res) => {
  try {
    const targetCareer = clampString(req.body.targetCareer, 80);
    if (!targetCareer) {
      return res.status(400).json({ success: false, message: 'targetCareer is required' });
    }

    const updated = await Storage.upsertProfile(req.user.id, {
      targetCareer,
      isCareerUnsure: false
    });
    await Storage.clearTodayMission(req.user.id);

    await Storage.logActivity(req.user.id, {
      refId: `career_${targetCareer}`,
      type: 'milestone',
      title: `Selected target career: ${targetCareer}`,
      minutes: 0
    });

    res.json({
      success: true,
      message: `Target career updated to ${targetCareer}`,
      profile: updated
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error setting target career' });
  }
});

export default router;
