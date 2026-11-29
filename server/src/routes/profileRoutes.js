import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { getSkillGapAnalysis } from '../services/aiService.js';
import {
  clampString,
  clampNumber,
  sanitizeSkillsArray,
  sanitizeInterestsArray
} from '../utils/validators.js';

const router = express.Router();

// GET /api/profile
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await Storage.findUserById(req.user.id);
    const profile = (await Storage.getProfile(req.user.id)) || null;
    const roadmap = (await Storage.getRoadmap(req.user.id)) || null;

    let readinessScore = 0;
    if (profile && profile.targetCareer && !profile.isCareerUnsure) {
      const gap = await getSkillGapAnalysis(profile.targetCareer, profile.skills || []);
      readinessScore = gap.readinessScore || 0;
    }

    const currentStreak = await Storage.getStreak(req.user.id);

    res.json({
      success: true,
      user: user ? { id: user.id || user._id, name: user.name, email: user.email } : null,
      profile,
      hasCompletedOnboarding: Boolean(profile && (profile.targetCareer || profile.isCareerUnsure)),
      readinessScore,
      stats: {
        completedTasksCount: roadmap ? roadmap.completedTasksCount || 0 : 0,
        totalTasksCount: roadmap ? roadmap.totalTasksCount || 0 : 0,
        roadmapProgress: roadmap ? roadmap.progressPercent || 0 : 0,
        currentStreak,
        weeklyHours: profile ? profile.weeklyHours || 10 : 10
      }
    });
  } catch (err) {
    console.error('Error fetching profile:', err.message);
    res.status(500).json({ success: false, message: 'Server error retrieving profile' });
  }
});

// POST /api/profile/onboarding
router.post('/onboarding', authenticateToken, async (req, res) => {
  try {
    const name = clampString(req.body.name, 80);
    const education = clampString(req.body.education, 60) || 'Undergraduate';
    const degree = clampString(req.body.degree, 80) || 'Bachelor of Technology';
    const branch = clampString(req.body.branch, 80) || 'Computer Science';
    const semester = clampString(req.body.semester, 60) || 'Year 2 / Semester 4';
    const interests = sanitizeInterestsArray(req.body.interests);
    const skills = sanitizeSkillsArray(req.body.skills);
    const rawCareer = clampString(req.body.targetCareer, 80);
    const unsureFlag = Boolean(req.body.isCareerUnsure || rawCareer === "I'm not sure yet");
    const dailyHours = clampNumber(req.body.dailyHours, 0.5, 12, 2);
    const weeklyHours = clampNumber(req.body.weeklyHours, 1, 70, 10);
    const targetTimeline = clampString(req.body.targetTimeline, 30) || '3 months';
    const experienceLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.experienceLevel)
      ? req.body.experienceLevel
      : 'Beginner';

    let updatedUser = null;
    if (name) {
      updatedUser = await Storage.updateUserName(req.user.id, name);
    }

    const profileData = {
      education,
      degree,
      branch,
      semester,
      interests,
      skills,
      targetCareer: unsureFlag ? "I'm not sure yet" : (rawCareer || 'Full Stack Developer'),
      isCareerUnsure: unsureFlag,
      dailyHours,
      weeklyHours,
      targetTimeline,
      experienceLevel
    };

    const saved = await Storage.upsertProfile(req.user.id, profileData);
    await Storage.clearTodayMission(req.user.id);

    await Storage.logActivity(req.user.id, {
      refId: 'onboarding_complete',
      type: 'milestone',
      title: unsureFlag
        ? 'Completed onboarding profile — exploring career options'
        : `Set career goal: ${profileData.targetCareer}`,
      minutes: 0
    });

    res.json({
      success: true,
      message: 'Onboarding completed successfully',
      profile: saved,
      user: updatedUser ? { id: updatedUser.id || updatedUser._id, name: updatedUser.name, email: updatedUser.email } : undefined
    });
  } catch (err) {
    console.error('Error saving onboarding profile:', err.message);
    res.status(500).json({ success: false, message: 'Failed to save onboarding details' });
  }
});

// PUT /api/profile (Explicit field whitelisting)
router.put('/', authenticateToken, async (req, res) => {
  try {
    const allowedUpdate = {};
    if (typeof req.body.education === 'string') allowedUpdate.education = clampString(req.body.education, 60);
    if (typeof req.body.degree === 'string') allowedUpdate.degree = clampString(req.body.degree, 80);
    if (typeof req.body.branch === 'string') allowedUpdate.branch = clampString(req.body.branch, 80);
    if (typeof req.body.semester === 'string') allowedUpdate.semester = clampString(req.body.semester, 60);
    if (Array.isArray(req.body.interests)) allowedUpdate.interests = sanitizeInterestsArray(req.body.interests);
    if (Array.isArray(req.body.skills)) allowedUpdate.skills = sanitizeSkillsArray(req.body.skills);
    if (req.body.dailyHours !== undefined) allowedUpdate.dailyHours = clampNumber(req.body.dailyHours, 0.5, 12, 2);
    if (req.body.weeklyHours !== undefined) allowedUpdate.weeklyHours = clampNumber(req.body.weeklyHours, 1, 70, 10);
    if (typeof req.body.targetTimeline === 'string') allowedUpdate.targetTimeline = clampString(req.body.targetTimeline, 30);
    if (typeof req.body.targetCareer === 'string') {
      const c = clampString(req.body.targetCareer, 80);
      allowedUpdate.targetCareer = c;
      allowedUpdate.isCareerUnsure = c === "I'm not sure yet";
    }

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      await Storage.updateUserName(req.user.id, clampString(req.body.name, 80));
    }

    const updated = await Storage.upsertProfile(req.user.id, allowedUpdate);
    res.json({
      success: true,
      message: 'Profile updated',
      profile: updated
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

export default router;
