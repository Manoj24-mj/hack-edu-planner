import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { getMentorResponse, getSkillGapAnalysis } from '../services/aiService.js';

const router = express.Router();

// GET /api/chat/history
router.get('/history', authenticateToken, (req, res) => {
  try {
    const chats = FileStore.getChats(req.user.id);
    res.json({
      success: true,
      messages: chats
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to retrieve chat history' });
  }
});

// POST /api/chat/send
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    }

    const user = FileStore.findUserById(req.user.id);
    const profile = FileStore.getProfile(req.user.id) || {};
    const roadmap = FileStore.getRoadmap(req.user.id) || null;
    const savedProjects = FileStore.getSavedProjects(req.user.id);
    const previousChats = FileStore.getChats(req.user.id);
    const currentStreak = FileStore.getStreak(req.user.id);

    const userMsgEntry = FileStore.addChatMessage(req.user.id, {
      role: 'user',
      content: message.trim()
    });

    const targetCareer =
      profile.targetCareer && profile.targetCareer !== "I'm not sure yet"
        ? profile.targetCareer
        : 'Full Stack Developer';

    const skillGap = await getSkillGapAnalysis(targetCareer, profile.skills || []);

    const mentorResponse = await getMentorResponse({
      userMessage: message.trim(),
      chatHistory: previousChats.slice(-8),
      userProfile: {
        name: user?.name || req.user.name || 'Student',
        targetCareer,
        skills: profile.skills || [],
        degree: profile.degree || 'Computer Science',
        branch: profile.branch || '',
        weeklyHours: profile.weeklyHours || 10,
        currentStreak,
        readinessScore: skillGap.readinessScore || 0
      },
      roadmap,
      skillGap,
      savedProjects
    });

    const assistantMsgEntry = FileStore.addChatMessage(req.user.id, {
      role: 'assistant',
      content: mentorResponse.reply,
      isDemoMode: mentorResponse.isDemoMode,
      notice: mentorResponse.notice
    });

    res.json({
      success: true,
      userMessage: userMsgEntry,
      assistantMessage: assistantMsgEntry
    });
  } catch (err) {
    console.error('Chat mentor error:', err);
    res.status(500).json({ success: false, message: 'Failed to get mentor response' });
  }
});

export default router;
