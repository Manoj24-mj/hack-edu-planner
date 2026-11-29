import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { generatePersonalizedRoadmap, getTodayMission } from '../services/aiService.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'pathora_hackathon_super_secret_jwt_key_2026';

function generateToken(user) {
  return jwt.sign(
    { id: user.id || user._id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = FileStore.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = FileStore.createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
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
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const user = FileStore.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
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
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// POST /api/auth/demo-login (1-Click judge demo with genuine seeded progress)
router.post('/demo-login', async (req, res) => {
  try {
    const demoEmail = 'alex.chen@student.edu';
    let user = FileStore.findUserByEmail(demoEmail);

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('DemoPass123!', salt);
      user = FileStore.createUser({
        name: 'Alex Chen',
        email: demoEmail,
        password: hashedPassword
      });

      const uid = user.id || user._id;
      const profile = FileStore.upsertProfile(uid, {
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

      // Seed real initial roadmap and complete 2 real tasks so metrics are 100% genuine
      const generatedRoadmap = await generatePersonalizedRoadmap({
        targetCareer: profile.targetCareer,
        skills: profile.skills,
        weeklyHours: profile.weeklyHours,
        desiredTimeline: profile.targetTimeline,
        experienceLevel: profile.experienceLevel
      });
      FileStore.saveRoadmap(uid, generatedRoadmap);
      FileStore.toggleTask(uid, 'w1-t1');
      FileStore.toggleTask(uid, 'w1-t3');

      const mission = await getTodayMission({
        targetCareer: profile.targetCareer,
        dailyHours: profile.dailyHours,
        roadmap: FileStore.getRoadmap(uid)
      });
      FileStore.saveMission(uid, mission);
      FileStore.toggleMissionTask(uid, 'mission-task-1');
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
    console.error('Demo login error:', err);
    res.status(500).json({ success: false, message: 'Error initializing demo user' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = FileStore.findUserById(req.user.id);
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

export default router;
