import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { getProjectRecommendations } from '../services/aiService.js';
import {
  ALLOWED_PROJECT_STATUSES,
  clampString,
  whitelistProjectPayload
} from '../utils/validators.js';

const router = express.Router();

// GET /api/projects/recommendations
router.get('/recommendations', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const profile = (await Storage.getProfile(req.user.id)) || {};
    const targetCareer =
      profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';
    const experienceLevel = profile.experienceLevel || 'Beginner';
    const skills = profile.skills || [];

    const recs = await getProjectRecommendations(targetCareer, experienceLevel, skills);
    const saved = await Storage.getSavedProjects(req.user.id);
    const savedIds = new Set(saved.map((s) => s.id));

    const annotated = (recs.projects || []).map((p) => ({
      ...p,
      isSaved: savedIds.has(p.id)
    }));

    res.json({
      success: true,
      projects: annotated,
      isDemoMode: recs.isDemoMode,
      notice: recs.notice
    });
  } catch (err) {
    console.error('Project recommendations error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve project recommendations' });
  }
});

// GET /api/projects/saved
router.get('/saved', authenticateToken, async (req, res) => {
  try {
    const saved = await Storage.getSavedProjects(req.user.id);
    res.json({
      success: true,
      projects: saved
    });
  } catch (err) {
    console.error('Get saved projects error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve saved projects' });
  }
});

// POST /api/projects/save
router.post('/save', authenticateToken, async (req, res) => {
  try {
    const project = whitelistProjectPayload(req.body);
    if (!project) {
      return res.status(400).json({ success: false, message: 'Invalid project payload: id and name are required' });
    }

    const saved = await Storage.saveProject(req.user.id, project);
    res.status(201).json({
      success: true,
      message: 'Project saved to portfolio plan',
      project: saved
    });
  } catch (err) {
    console.error('Save project error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to save project' });
  }
});

// PATCH /api/projects/saved/:projectId
router.patch('/saved/:projectId', authenticateToken, async (req, res) => {
  try {
    const projectId = clampString(req.params.projectId, 60);
    const status = clampString(req.body.status, 30);

    if (!projectId || !ALLOWED_PROJECT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_PROJECT_STATUSES.join(', ')}`
      });
    }

    const updated = await Storage.updateProjectStatus(req.user.id, projectId, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({
      success: true,
      message: `Project status updated to ${status}`,
      project: updated
    });
  } catch (err) {
    console.error('Update project status error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update project' });
  }
});

// DELETE /api/projects/saved/:projectId
router.delete('/saved/:projectId', authenticateToken, async (req, res) => {
  try {
    const projectId = clampString(req.params.projectId, 60);
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'Invalid project identifier' });
    }

    await Storage.removeSavedProject(req.user.id, projectId);
    res.json({
      success: true,
      message: 'Project removed from saved plan'
    });
  } catch (err) {
    console.error('Remove saved project error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to remove project' });
  }
});

export default router;
