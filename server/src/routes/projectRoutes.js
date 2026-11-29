import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { getProjectRecommendations } from '../services/aiService.js';

const router = express.Router();

// GET /api/projects/recommendations
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    const profile = FileStore.getProfile(req.user.id) || {};
    const targetCareer = profile.targetCareer || 'Full Stack Developer';
    const experienceLevel = profile.experienceLevel || 'Beginner';
    const skills = profile.skills || [];

    const recs = await getProjectRecommendations(targetCareer, experienceLevel, skills);
    const saved = FileStore.getSavedProjects(req.user.id);
    const savedIds = new Set(saved.map(s => s.id));

    // Annotate whether projects are already saved
    const annotated = (recs.projects || []).map(p => ({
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
    console.error('Project recommendations error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve project recommendations' });
  }
});

// GET /api/projects/saved
router.get('/saved', authenticateToken, (req, res) => {
  try {
    const saved = FileStore.getSavedProjects(req.user.id);
    res.json({
      success: true,
      projects: saved
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve saved projects' });
  }
});

// POST /api/projects/save
router.post('/save', authenticateToken, (req, res) => {
  try {
    const project = req.body;
    if (!project || !project.id || !project.name) {
      return res.status(400).json({ success: false, message: 'Invalid project data' });
    }

    const saved = FileStore.saveProject(req.user.id, project);
    res.status(201).json({
      success: true,
      message: 'Project saved to portfolio plan',
      project: saved
    });
  } catch (err) {
    console.error('Save project error:', err);
    res.status(500).json({ success: false, message: 'Failed to save project' });
  }
});

// PATCH /api/projects/saved/:projectId
router.patch('/saved/:projectId', authenticateToken, (req, res) => {
  try {
    const { projectId } = req.params;
    const { status } = req.body; // 'Planned' | 'In-Progress' | 'Completed'

    const updated = FileStore.updateProjectStatus(req.user.id, projectId, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({
      success: true,
      message: `Project status updated to ${status}`,
      project: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update project' });
  }
});

// DELETE /api/projects/saved/:projectId
router.delete('/saved/:projectId', authenticateToken, (req, res) => {
  try {
    const { projectId } = req.params;
    FileStore.removeSavedProject(req.user.id, projectId);
    res.json({
      success: true,
      message: 'Project removed from saved plan'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove project' });
  }
});

export default router;
