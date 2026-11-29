import express from 'express';
import { Storage } from '../config/storage.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { clampString, isValidEmail } from '../utils/validators.js';

const router = express.Router();

const ALLOWED_TOPICS = [
  'General Question',
  'Product Feedback',
  'Bug Report',
  'Privacy & Data Request',
  'Partnership / Educator Inquiry'
];

// POST /api/contact
router.post('/', contactLimiter, async (req, res) => {
  try {
    // Honeypot check to silently drop automated bot spam
    if (req.body.website && String(req.body.website).trim() !== '') {
      return res.status(200).json({
        success: true,
        message: 'Inquiry received.',
        emailDispatched: false
      });
    }

    const name = clampString(req.body.name, 100);
    const email = clampString(req.body.email, 254).toLowerCase();
    const rawTopic = clampString(req.body.topic, 60);
    const topic = ALLOWED_TOPICS.includes(rawTopic) ? rawTopic : 'General Question';
    const message = clampString(req.body.message, 2000);

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your name (minimum 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ success: false, message: 'Please enter a message (minimum 10 characters).' });
    }

    const saved = await Storage.saveContact({
      name,
      email,
      topic,
      message,
      status: 'saved_in_database',
      emailDispatched: false
    });

    res.status(201).json({
      success: true,
      submissionId: saved.id,
      emailDispatched: false,
      message: 'Your message has been saved to our database. Outbound email notifications are not configured on this deployment.'
    });
  } catch (err) {
    console.error('Contact submission error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to submit inquiry. Please try again later.' });
  }
});

export default router;
