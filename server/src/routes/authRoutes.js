import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Storage } from '../config/storage.js';
import { getJwtSecret } from '../config/env.js';
import { authenticateToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { isValidEmail, clampString } from '../utils/validators.js';
import { generatePersonalizedRoadmap, getTodayMission } from '../services/aiService.js';

const router = express.Router();

function generateToken(user) {
  return jwt.sign(
    { id: user.id || user._id, email: user.email, name: user.name },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const name = clampString(req.body.name, 80);
    const email = clampString(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Password must be between 8 and 128 characters.' });
    }

    const existing = await Storage.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await Storage.createUser({
      name,
      email,
      password: hashedPassword
    });

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id || newUser._id,
        name: newUser.name,
        email: newUser.email
      }
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const email = clampString(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await Storage.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// POST /api/auth/demo-login (1-Click demo workspace with genuine seeded progress)
router.post('/demo-login', authLimiter, async (req, res) => {
  try {
    const demoEmail = 'alex.chen@student.edu';
    let user = await Storage.findUserByEmail(demoEmail);

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('DemoPass123!', salt);
      user = await Storage.createUser({
        name: 'Alex Chen',
        email: demoEmail,
        password: hashedPassword
      });

      const uid = user.id || user._id;
      const profile = await Storage.upsertProfile(uid, {
        education: 'Undergraduate',
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        semester: '5th Semester (Year 3)',
        interests: ['Web Development', 'AI/ML', 'Cloud Computing'],
        skills: [
          { name: 'JavaScript', level: 'Intermediate' },
          { name: 'React', level: 'Beginner' },
          { name: 'Python', level: 'Intermediate' },
          { name: 'Git', level: 'Intermediate' }
        ],
        targetCareer: 'Full Stack Developer',
        isCareerUnsure: false,
        dailyHours: 2,
        weeklyHours: 12,
        targetTimeline: '3 months',
        experienceLevel: 'Intermediate'
      });

      const generatedRoadmap = await generatePersonalizedRoadmap({
        targetCareer: profile.targetCareer,
        skills: profile.skills,
        weeklyHours: profile.weeklyHours,
        desiredTimeline: profile.targetTimeline,
        experienceLevel: profile.experienceLevel
      });
      await Storage.saveRoadmap(uid, generatedRoadmap);
      await Storage.toggleTask(uid, 'w1-t1');
      await Storage.toggleTask(uid, 'w1-t3');

      const mission = await getTodayMission({
        targetCareer: profile.targetCareer,
        dailyHours: profile.dailyHours,
        roadmap: await Storage.getRoadmap(uid)
      });
      await Storage.saveMission(uid, mission);
      await Storage.toggleMissionTask(uid, 'mission-task-1');
    }

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Demo login error:', err.message);
    res.status(500).json({ success: false, message: 'Error initializing demo user' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await Storage.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error retrieving user' });
  }
});

// DELETE /api/auth/account (Secure, authenticated, confirmation-enforced account deletion)
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const confirmation = req.body?.confirmation;
    if (confirmation !== 'DELETE') {
      return res.status(400).json({
        success: false,
        message: 'Explicit confirmation required. Please provide {"confirmation": "DELETE"} to permanently delete your account.'
      });
    }

    const userId = req.user.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication session invalid.' });
    }

    const user = await Storage.findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    await Storage.deleteAccount(userId);

    res.json({
      success: true,
      message: 'Account and all associated personal data permanently deleted.'
    });
  } catch (err) {
    console.error('Account deletion error:', err.message);
    res.status(500).json({ success: false, message: 'Error deleting account data' });
  }
});

export default router;
