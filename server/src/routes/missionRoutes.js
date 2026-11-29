import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { getTodayMission, getSkillGapAnalysis } from '../services/aiService.js';

const router = express.Router();

// GET /api/mission/today
router.get('/today', authenticateToken, async (req, res) => {
  try {
    let mission = FileStore.getMission(req.user.id);
    const profile = FileStore.getProfile(req.user.id) || {};
    const roadmap = FileStore.getRoadmap(req.user.id) || null;

    if (!mission) {
      const targetCareer = profile.targetCareer && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';
      const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

      const generated = await getTodayMission({
        targetCareer,
        dailyHours: profile.dailyHours || 2,
        roadmap,
        skillGap
      });
      mission = FileStore.saveMission(req.user.id, generated);
    }

    res.json({
      success: true,
      mission
    });
  } catch (err) {
    console.error('Get mission error:', err);
    res.status(500).json({ success: false, message: "Failed to retrieve today's mission" });
  }
});

// POST /api/mission/generate (Regenerate mission)
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const profile = FileStore.getProfile(req.user.id) || {};
    const roadmap = FileStore.getRoadmap(req.user.id) || null;
    const { dailyHours = profile.dailyHours || 2 } = req.body;

    const targetCareer = profile.targetCareer && profile.targetCareer !== "I'm not sure yet"
      ? profile.targetCareer
      : 'Full Stack Developer';
    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const generated = await getTodayMission({
      targetCareer,
      dailyHours: Number(dailyHours),
      roadmap,
      skillGap
    });

    const saved = FileStore.saveMission(req.user.id, generated);

    res.json({
      success: true,
      message: 'New mission generated for today',
      mission: saved
    });
  } catch (err) {
    console.error('Generate mission error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate mission' });
  }
});

// POST /api/mission/task/:taskId/toggle
router.post('/task/:taskId/toggle', authenticateToken, (req, res) => {
  try {
    const { taskId } = req.params;
    const updatedMission = FileStore.toggleMissionTask(req.user.id, taskId);

    if (!updatedMission) {
      return res.status(404).json({ success: false, message: 'Mission or task not found' });
    }

    res.json({
      success: true,
      mission: updatedMission
    });
  } catch (err) {
    console.error('Toggle mission task error:', err);
    res.status(500).json({ success: false, message: 'Failed to update mission task' });
  }
});

export default router;
