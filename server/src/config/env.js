import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, then optional root .env without overriding already-set platform env vars
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral secure secret for local dev only if JWT_SECRET is omitted;
// Production strictly requires a configured JWT_SECRET.
let cachedJwtSecret = process.env.JWT_SECRET ? process.env.JWT_SECRET.trim() : '';

if (!cachedJwtSecret) {
  if (isProduction) {
    console.error('FATAL: JWT_SECRET environment variable must be set in production.');
    process.exit(1);
  }
  cachedJwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('WARN: JWT_SECRET not set; generated ephemeral dev secret for this process.');
}

export function getJwtSecret() {
  return cachedJwtSecret;
}

export function getAllowedOrigins() {
  const raw = [process.env.CLIENT_URL || '', process.env.RENDER_EXTERNAL_URL || ''].join(',');
  const fromEnv = raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (isProduction) {
    return Array.from(new Set(fromEnv));
  }

  return Array.from(
    new Set([
      ...fromEnv,
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      'http://localhost:5173',
      'http://127.0.0.1:5173'
    ])
  );
}

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: isProduction,
  MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
  GEMINI_API_KEY: (process.env.GEMINI_API_KEY || '').trim(),
  YOUTUBE_API_KEY: (process.env.YOUTUBE_API_KEY || '').trim(),
  GITHUB_TOKEN: (process.env.GITHUB_TOKEN || '').trim(),
  TAVILY_API_KEY: (process.env.TAVILY_API_KEY || '').trim(),
  CLIENT_URL: (process.env.CLIENT_URL || '').trim(),
  ALLOW_EPHEMERAL_DEMO: process.env.ALLOW_EPHEMERAL_DEMO === 'true'
};

export function hasConfiguredKey(val) {
  const clean = (val || '').trim();
  return Boolean(clean && clean.length > 8 && !clean.includes('your_') && !clean.includes('replace_with'));
}
