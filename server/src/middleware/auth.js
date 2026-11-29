import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }, (err, decoded) => {
    if (err || !decoded || !decoded.id) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = {
      id: String(decoded.id),
      email: decoded.email ? String(decoded.email) : '',
      name: decoded.name ? String(decoded.name) : ''
    };
    next();
  });
}
