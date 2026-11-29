import express from 'express';
import { Storage } from '../config/storage.js';
import { authenticateToken } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { getMentorResponse, getSkillGapAnalysis } from '../services/aiService.js';
import { ALLOWED_MENTOR_MODES, clampString } from '../utils/validators.js';

const router = express.Router();

// GET /api/chat/history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const chats = await Storage.getChats(req.user.id);
    res.json({
      success: true,
      messages: chats
    });
  } catch (err) {
    console.error('Get chat history error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve chat history' });
  }
});

// POST /api/chat/send
router.post('/send', authenticateToken, aiLimiter, async (req, res) => {
  try {
    const cleanMessage = clampString(req.body.message, 2000);
    if (!cleanMessage) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    }

    const rawMode = clampString(req.body.mode, 40);
    const mode = ALLOWED_MENTOR_MODES.includes(rawMode) ? rawMode : 'Career Guidance';
    const rawLang = clampString(req.body.language, 30);
    const language = rawLang || 'English';

    const [user, profileData, roadmap, savedProjects, savedResources, previousChats, currentStreak] = await Promise.all([
      Storage.findUserById(req.user.id),
      Storage.getProfile(req.user.id),
      Storage.getRoadmap(req.user.id),
      Storage.getSavedProjects(req.user.id),
      Storage.getSavedResources(req.user.id),
      Storage.getChats(req.user.id),
      Storage.getStreak(req.user.id)
    ]);

    const profile = profileData || {};

    const userMsgEntry = await Storage.addChatMessage(req.user.id, {
      role: 'user',
      mode,
      language,
      content: cleanMessage
    });

    const targetCareer =
      profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';

    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const mentorResponse = await getMentorResponse({
      userMessage: cleanMessage,
      chatHistory: previousChats.slice(-8),
      userProfile: {
        name: user?.name || req.user.name || 'Student',
        education: profile.education || 'Undergraduate',
        semester: profile.semester || '',
        interests: profile.interests || [],
        targetCareer,
        skills: profile.skills || [],
        degree: profile.degree || 'Computer Science',
        branch: profile.branch || '',
        dailyHours: profile.dailyHours || 2,
        weeklyHours: profile.weeklyHours || 10,
        currentStreak,
        readinessScore: skillGap.readinessScore || 0
      },
      roadmap: roadmap || null,
      skillGap,
      savedProjects,
      savedResources,
      mode,
      language
    });

    const assistantMsgEntry = await Storage.addChatMessage(req.user.id, {
      role: 'assistant',
      mode: mentorResponse.mode,
      language: mentorResponse.language || language,
      content: mentorResponse.reply,
      suggestedResources: mentorResponse.suggestedResources || [],
      isDemoMode: mentorResponse.isDemoMode,
      notice: mentorResponse.notice
    });

    res.json({
      success: true,
      userMessage: userMsgEntry,
      assistantMessage: assistantMsgEntry
    });
  } catch (err) {
    console.error('Chat mentor error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to get mentor response' });
  }
});

export default router;
