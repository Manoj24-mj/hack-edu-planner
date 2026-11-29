import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { getTodayMission, getSkillGapAnalysis } from '../services/aiService.js';
import { clampNumber, clampString } from '../utils/validators.js';

const router = express.Router();

// GET /api/mission/today
router.get('/today', authenticateToken, async (req, res) => {
  try {
    let mission = await Storage.getMission(req.user.id);
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const roadmap = (await Storage.getRoadmap(req.user.id)) || null;

    if (!mission) {
      const targetCareer =
        profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
          ? profile.targetCareer
          : 'Full Stack Developer';
      const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

      const generated = await getTodayMission({
        targetCareer,
        dailyHours: clampNumber(profile.dailyHours, 1, 16, 2),
        roadmap,
        skillGap
      });
      mission = await Storage.saveMission(req.user.id, generated);
    }

    res.json({
      success: true,
      mission
    });
  } catch (err) {
    console.error('Get mission error:', err.message);
    res.status(500).json({ success: false, message: "Failed to retrieve today's mission" });
  }
});

// POST /api/mission/generate (Regenerate mission)
router.post('/generate', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const roadmap = (await Storage.getRoadmap(req.user.id)) || null;
    const dailyHours = clampNumber(req.body.dailyHours ?? profile.dailyHours, 1, 16, 2);

    const targetCareer =
      profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';
    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const generated = await getTodayMission({
      targetCareer,
      dailyHours,
      roadmap,
      skillGap
    });

    const saved = await Storage.saveMission(req.user.id, generated);

    res.json({
      success: true,
      message: 'New mission generated for today',
      mission: saved
    });
  } catch (err) {
    console.error('Generate mission error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to generate mission' });
  }
});

// POST /api/mission/task/:taskId/toggle
router.post('/task/:taskId/toggle', authenticateToken, async (req, res) => {
  try {
    const taskId = clampString(req.params.taskId, 80);
    if (!taskId) {
      return res.status(400).json({ success: false, message: 'Invalid task identifier' });
    }

    const updatedMission = await Storage.toggleMissionTask(req.user.id, taskId);
    if (!updatedMission) {
      return res.status(404).json({ success: false, message: 'Mission or task not found' });
    }

    res.json({
      success: true,
      mission: updatedMission
    });
  } catch (err) {
    console.error('Toggle mission task error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update mission task' });
  }
});

export default router;
