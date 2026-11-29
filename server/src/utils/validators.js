const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ALLOWED_PROJECT_STATUSES = ['Planned', 'In-Progress', 'Completed'];

export const ALLOWED_SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const ALLOWED_MENTOR_MODES = [
  'Career Guidance',
  'Learning Assistant',
  'Project Assistant',
  'Interview Preparation'
];

export function isSafeHttpUrl(raw) {
  if (typeof raw !== 'string') return false;
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizePlainText(val, maxLen = 400) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254 && EMAIL_REGEX.test(email.trim());
}

export function clampString(val, maxLen = 120) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeSkillsArray(skills) {
  if (!Array.isArray(skills)) return [];
  return skills
    .slice(0, 30)
    .filter((s) => s && typeof s.name === 'string' && s.name.trim())
    .map((s) => ({
      name: clampString(s.name, 60),
      level: ALLOWED_SKILL_LEVELS.includes(s.level) ? s.level : 'Beginner'
    }));
}

export function sanitizeInterestsArray(interests) {
  if (!Array.isArray(interests)) return [];
  return interests
    .slice(0, 15)
    .filter((i) => typeof i === 'string' && i.trim())
    .map((i) => clampString(i, 60));
}

export function whitelistProjectPayload(body) {
  if (!body || typeof body !== 'object') return null;
  const id = clampString(body.id, 60);
  const name = clampString(body.name, 140);
  if (!id || !name) return null;

  return {
    id,
    name,
    tier: ['Beginner', 'Intermediate', 'Advanced'].includes(body.tier) ? body.tier : 'Beginner',
    problemStatement: clampString(body.problemStatement || '', 500),
    estimatedDuration: clampString(body.estimatedDuration || '1–2 weeks', 40),
    techStack: Array.isArray(body.techStack) ? body.techStack.slice(0, 10).map((t) => clampString(String(t), 40)) : [],
    skillsLearned: Array.isArray(body.skillsLearned) ? body.skillsLearned.slice(0, 10).map((s) => clampString(String(s), 60)) : [],
    coreFeatures: Array.isArray(body.coreFeatures) ? body.coreFeatures.slice(0, 10).map((f) => clampString(String(f), 200)) : [],
    stepByStepPlan: Array.isArray(body.stepByStepPlan) ? body.stepByStepPlan.slice(0, 10).map((s) => clampString(String(s), 260)) : [],
    possibleExtensions: Array.isArray(body.possibleExtensions) ? body.possibleExtensions.slice(0, 6).map((e) => clampString(String(e), 200)) : []
  };
}

export function whitelistResourcePayload(body) {
  if (!body || typeof body !== 'object') return null;
  const id = clampString(body.id, 90);
  const title = sanitizePlainText(body.title, 180);
  const url = typeof body.url === 'string' ? body.url.trim().slice(0, 500) : '';
  if (!id || !title || !isSafeHttpUrl(url)) return null;

  return {
    id,
    title,
    url,
    platform: sanitizePlainText(body.platform || 'Resource', 50),
    category: sanitizePlainText(body.category || 'Career Development', 60),
    skill: sanitizePlainText(body.skill || 'General', 60),
    difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(body.difficulty) ? body.difficulty : 'Beginner',
    estimatedTime: sanitizePlainText(body.estimatedTime || 'Self-paced', 40),
    pricingType: ['Free', 'Freemium', 'Paid', 'Verify on provider'].includes(body.pricingType)
      ? body.pricingType
      : 'Verify on provider',
    description: sanitizePlainText(body.description || '', 450),
    whyRecommended: sanitizePlainText(body.whyRecommended || '', 260),
    sourceType: sanitizePlainText(body.sourceType || 'curated', 40)
  };
}

export function redactSecrets(val) {
  if (!val) return '';
  const str = typeof val === 'string' ? val : (val.message || String(val));
  return str
    .replace(/mongodb(?:\+srv)?:\/\/[^:]+:[^@]+@/gi, 'mongodb+srv://[REDACTED_USER]:[REDACTED_AUTH]@')
    .replace(/AIza[0-9A-Za-z-_]{35}/g, '[REDACTED_GOOGLE_KEY]')
    .replace(/AQ\.[0-9A-Za-z-_]{40,}/g, '[REDACTED_GEMINI_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/gi, 'Bearer [REDACTED_JWT]')
    .replace(/ghp_[0-9A-Za-z]{36}/g, '[REDACTED_GITHUB_TOKEN]')
    .replace(/tvly-[0-9A-Za-z]{32}/g, '[REDACTED_TAVILY_KEY]');
}
