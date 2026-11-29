import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { generatePersonalizedRoadmap } from '../services/aiService.js';
import { clampString, clampNumber } from '../utils/validators.js';

const router = express.Router();

// GET /api/roadmap
router.get('/', authenticateToken, async (req, res) => {
  try {
    let roadmap = await Storage.getRoadmap(req.user.id);
    const profile = (await Storage.getProfile(req.user.id)) || {};

    if (!roadmap && profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet") {
      const generated = await generatePersonalizedRoadmap({
        targetCareer: profile.targetCareer,
        skills: profile.skills || [],
        weeklyHours: profile.weeklyHours || 10,
        desiredTimeline: profile.targetTimeline || '3 months',
        experienceLevel: profile.experienceLevel || 'Beginner'
      });
      roadmap = await Storage.saveRoadmap(req.user.id, generated);
    }

    res.json({
      success: true,
      roadmap
    });
  } catch (err) {
    console.error('Get roadmap error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch roadmap' });
  }
});

// POST /api/roadmap/generate
router.post('/generate', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const targetCareer =
      clampString(req.body.targetCareer, 80) ||
      (profile.targetCareer && profile.targetCareer !== "I'm not sure yet" ? profile.targetCareer : 'Full Stack Developer');
    const weeklyHours = clampNumber(req.body.weeklyHours ?? profile.weeklyHours, 1, 70, 10);
    const desiredTimeline = clampString(req.body.desiredTimeline, 30) || profile.targetTimeline || '3 months';
    const experienceLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.experienceLevel)
      ? req.body.experienceLevel
      : (profile.experienceLevel || 'Beginner');

    const generated = await generatePersonalizedRoadmap({
      targetCareer,
      skills: profile.skills || [],
      weeklyHours,
      desiredTimeline,
      experienceLevel
    });

    const saved = await Storage.saveRoadmap(req.user.id, generated);
    await Storage.upsertProfile(req.user.id, {
      weeklyHours,
      targetTimeline: desiredTimeline,
      targetCareer,
      isCareerUnsure: false
    });

    res.json({
      success: true,
      message: 'Roadmap generated successfully',
      roadmap: saved
    });
  } catch (err) {
    console.error('Roadmap generation error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to generate roadmap' });
  }
});

// POST /api/roadmap/task/:taskId/toggle
router.post('/task/:taskId/toggle', authenticateToken, async (req, res) => {
  try {
    const taskId = clampString(req.params.taskId, 60);
    if (!taskId) {
      return res.status(400).json({ success: false, message: 'Invalid task id' });
    }
    const updatedRoadmap = await Storage.toggleTask(req.user.id, taskId);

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
    console.error('Toggle task error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update task completion' });
  }
});

export default router;
