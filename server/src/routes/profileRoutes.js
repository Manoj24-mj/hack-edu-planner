import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { getSkillGapAnalysis } from '../services/aiService.js';

const router = express.Router();

// GET /api/profile
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = FileStore.findUserById(req.user.id);
    const profile = FileStore.getProfile(req.user.id) || null;
    const roadmap = FileStore.getRoadmap(req.user.id) || null;

    let readinessScore = 0;
    if (profile && profile.targetCareer && !profile.isCareerUnsure) {
      const gap = await getSkillGapAnalysis(profile.targetCareer, profile.skills || []);
      readinessScore = gap.readinessScore || 0;
    }

    const currentStreak = FileStore.getStreak(req.user.id);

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
    console.error('Error fetching profile:', err);
    res.status(500).json({ success: false, message: 'Server error retrieving profile' });
  }
});

// POST /api/profile/onboarding
router.post('/onboarding', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      education,
      degree,
      branch,
      semester,
      interests = [],
      skills = [],
      targetCareer,
      isCareerUnsure = false,
      dailyHours = 2,
      weeklyHours = 10,
      targetTimeline = '3 months',
      experienceLevel = 'Beginner'
    } = req.body;

    let updatedUser = null;
    if (name && name.trim()) {
      updatedUser = FileStore.updateUserName(req.user.id, name.trim());
    }

    const unsureFlag = Boolean(isCareerUnsure || targetCareer === "I'm not sure yet");

    const profileData = {
      education: education || 'Undergraduate',
      degree: degree || 'Bachelor of Science / Technology',
      branch: branch || 'Computer Science',
      semester: semester || 'Year 2 / Semester 4',
      interests,
      skills,
      targetCareer: unsureFlag ? "I'm not sure yet" : (targetCareer || 'Full Stack Developer'),
      isCareerUnsure: unsureFlag,
      dailyHours: Number(dailyHours) || 2,
      weeklyHours: Number(weeklyHours) || 10,
      targetTimeline: targetTimeline || '3 months',
      experienceLevel: experienceLevel || 'Beginner'
    };

    const saved = FileStore.upsertProfile(req.user.id, profileData);
    FileStore.clearTodayMission(req.user.id);

    FileStore.logActivity(req.user.id, {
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
    console.error('Error saving onboarding profile:', err);
    res.status(500).json({ success: false, message: 'Failed to save onboarding details' });
  }
});

// PUT /api/profile
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { name, ...rest } = req.body;
    if (name && name.trim()) {
      FileStore.updateUserName(req.user.id, name.trim());
    }
    const updated = FileStore.upsertProfile(req.user.id, rest);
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
