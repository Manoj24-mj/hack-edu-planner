import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { generatePersonalizedRoadmap } from '../services/aiService.js';

const router = express.Router();

// GET /api/roadmap
router.get('/', authenticateToken, async (req, res) => {
  try {
    let roadmap = FileStore.getRoadmap(req.user.id);
    const profile = FileStore.getProfile(req.user.id) || {};

    if (!roadmap && profile.targetCareer) {
      // Auto-generate initial roadmap if profile exists
      const generated = await generatePersonalizedRoadmap({
        targetCareer: profile.targetCareer,
        skills: profile.skills || [],
        weeklyHours: profile.weeklyHours || 10,
        desiredTimeline: profile.targetTimeline || '3 months',
        experienceLevel: profile.experienceLevel || 'Beginner'
      });
      roadmap = FileStore.saveRoadmap(req.user.id, generated);
    }

    res.json({
      success: true,
      roadmap
    });
  } catch (err) {
    console.error('Get roadmap error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch roadmap' });
  }
});

// POST /api/roadmap/generate (Regenerate or customize)
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const profile = FileStore.getProfile(req.user.id) || {};
    const {
      targetCareer = profile.targetCareer || 'Full Stack Developer',
      weeklyHours = profile.weeklyHours || 10,
      desiredTimeline = profile.targetTimeline || '3 months',
      experienceLevel = profile.experienceLevel || 'Beginner'
    } = req.body;

    const generated = await generatePersonalizedRoadmap({
      targetCareer,
      skills: profile.skills || [],
      weeklyHours: Number(weeklyHours),
      desiredTimeline,
      experienceLevel
    });

    const saved = FileStore.saveRoadmap(req.user.id, generated);

    // Also update weeklyHours in profile if changed
    FileStore.upsertProfile(req.user.id, { weeklyHours: Number(weeklyHours), targetCareer });

    res.json({
      success: true,
      message: 'Roadmap generated successfully',
      roadmap: saved
    });
  } catch (err) {
    console.error('Roadmap generation error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate roadmap' });
  }
});

// POST /api/roadmap/task/:taskId/toggle
router.post('/task/:taskId/toggle', authenticateToken, (req, res) => {
  try {
    const { taskId } = req.params;
    const updatedRoadmap = FileStore.toggleTask(req.user.id, taskId);

    if (!updatedRoadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap or task not found' });
    }

    res.json({
      success: true,
      roadmap: updatedRoadmap,
      progressPercent: updatedRoadmap.progressPercent,
      completedTasksCount: updatedRoadmap.completedTasksCount,
      totalTasksCount: updatedRoadmap.totalTasksCount
    });
  } catch (err) {
    console.error('Toggle task error:', err);
    res.status(500).json({ success: false, message: 'Failed to update task completion' });
  }
});

export default router;
