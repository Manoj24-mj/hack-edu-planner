import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Configure isolated temp filestore BEFORE importing server modules
const tempDbPath = path.join(os.tmpdir(), `pathora_test_db_${Date.now()}_${Math.random().toString(36).slice(2)}.json`);
process.env.PATHORA_DATA_FILE = tempDbPath;
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'pathora_automated_test_secret_key_32bytes!';
process.env.MONGODB_URI = '';
process.env.GEMINI_API_KEY = '';

const { createApp } = await import('../src/server.js');
const { Storage } = await import('../src/config/storage.js');

let server;
let baseUrl;

async function api(pathname, { method = 'GET', token, body, rawBody, headers = {} } = {}) {
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  if (body !== undefined) reqHeaders['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: reqHeaders,
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

describe('PATHORA AI Backend API & Security Suite', () => {
  before(async () => {
    const { app } = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    try {
      if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
    } catch {}
  });

  test('Health check returns honest status & security headers', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'online');
    assert.equal(res.json.storageMode, 'filestore');
    assert.equal(res.json.isLiveAI, false);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.ok(res.headers.get('content-security-policy'));
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  test('Unknown /api/* endpoint returns JSON 404 instead of SPA HTML', async () => {
    const res = await api('/api/nonexistent-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.json.success, false);
  });

  test('Malformed JSON payload returns clean 400 without stack trace', async () => {
    const res = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      rawBody: '{"email": "broken'
    });
    assert.equal(res.status, 400);
    assert.equal(res.json.success, false);
    assert.equal(res.text.includes('SyntaxError'), false);
  });

  test('Protected route rejects missing or forged JWT', async () => {
    const unauth = await api('/api/profile');
    assert.equal(unauth.status, 401);

    const badToken = await api('/api/profile', { token: 'invalid.jwt.token' });
    assert.equal(badToken.status, 403);
  });

  test('Auth validation, registration, duplicate rejection, and demo-safe isolation', async () => {
    const shortPw = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada', email: 'ada@example.com', password: '123' }
    });
    assert.equal(shortPw.status, 400);

    const badEmail = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada', email: 'not-an-email', password: 'Password123!' }
    });
    assert.equal(badEmail.status, 400);

    const regA = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User Alpha', email: 'alpha@pathora.test', password: 'Password123!' }
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.json.token);
    const tokenA = regA.json.token;

    const dup = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User Alpha', email: 'alpha@pathora.test', password: 'Password123!' }
    });
    assert.equal(dup.status, 400);

    // Onboarding with "I'm not sure yet" must NOT auto-generate a roadmap
    const onb = await api('/api/profile/onboarding', {
      method: 'POST',
      token: tokenA,
      body: {
        name: 'User Alpha',
        education: 'Undergraduate',
        degree: 'B.Tech',
        branch: 'Computer Science',
        interests: ['Web Development', 'AI/ML'],
        skills: [{ name: 'JavaScript', level: 'Intermediate' }],
        targetCareer: "I'm not sure yet",
        isCareerUnsure: true,
        dailyHours: 2,
        weeklyHours: 10,
        $maliciousOperator: 'ignored',
        __proto__: { polluted: true }
      }
    });
    assert.equal(onb.status, 200);
    assert.equal(onb.json.profile.isCareerUnsure, true);
    assert.equal(onb.json.profile.$maliciousOperator, undefined);

    const roadmapWhileUnsure = await api('/api/roadmap', { token: tokenA });
    assert.equal(roadmapWhileUnsure.status, 200);
    assert.equal(roadmapWhileUnsure.json.roadmap, null);

    // Career recommendations & selection
    const recs = await api('/api/career/recommendations', { token: tokenA });
    assert.equal(recs.status, 200);
    assert.ok(Array.isArray(recs.json.recommendations));
    assert.ok(recs.json.recommendations.length >= 3);

    const selectRes = await api('/api/career/select', {
      method: 'POST',
      token: tokenA,
      body: { targetCareer: 'Full Stack Developer' }
    });
    assert.equal(selectRes.status, 200);
    assert.equal(selectRes.json.profile.isCareerUnsure, false);

    // Skill gap analysis
    const gapRes = await api('/api/career/skill-gap', {
      method: 'POST',
      token: tokenA,
      body: { targetCareer: 'Full Stack Developer' }
    });
    assert.equal(gapRes.status, 200);
    assert.equal(typeof gapRes.json.readinessScore, 'number');
    assert.ok(Array.isArray(gapRes.json.missingSkills));

    // Roadmap auto-generation & task toggle
    const roadmapRes = await api('/api/roadmap', { token: tokenA });
    assert.equal(roadmapRes.status, 200);
    assert.ok(roadmapRes.json.roadmap);
    const firstTaskId = roadmapRes.json.roadmap.phases[0].weeks[0].tasks[0].id;
    assert.ok(firstTaskId);

    const toggleRes = await api(`/api/roadmap/task/${firstTaskId}/toggle`, {
      method: 'POST',
      token: tokenA
    });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.json.completedTasksCount, 1);

    const bogusRoadmapTask = await api('/api/roadmap/task/does_not_exist_99/toggle', {
      method: 'POST',
      token: tokenA
    });
    assert.equal(bogusRoadmapTask.status, 404);

    // Daily mission & toggle
    const missionRes = await api('/api/mission/today', { token: tokenA });
    assert.equal(missionRes.status, 200);
    const firstMissionTaskId = missionRes.json.mission.tasks[0].id;
    const toggleMission = await api(`/api/mission/task/${firstMissionTaskId}/toggle`, {
      method: 'POST',
      token: tokenA
    });
    assert.equal(toggleMission.status, 200);
    assert.equal(toggleMission.json.mission.completedCount, 1);

    const bogusMissionTask = await api('/api/mission/task/does_not_exist_99/toggle', {
      method: 'POST',
      token: tokenA
    });
    assert.equal(bogusMissionTask.status, 404);

    // Saved project validation & CRUD
    const badProj = await api('/api/projects/save', {
      method: 'POST',
      token: tokenA,
      body: { name: 'Missing ID' }
    });
    assert.equal(badProj.status, 400);

    const saveProj = await api('/api/projects/save', {
      method: 'POST',
      token: tokenA,
      body: {
        id: 'proj_alpha_1',
        name: 'Student API Portal',
        tier: 'Intermediate',
        techStack: ['Node.js', 'Express']
      }
    });
    assert.equal(saveProj.status, 201);

    const badStatus = await api('/api/projects/saved/proj_alpha_1', {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'InvalidArbitraryStatus' }
    });
    assert.equal(badStatus.status, 400);

    const goodStatus = await api('/api/projects/saved/proj_alpha_1', {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'Completed' }
    });
    assert.equal(goodStatus.status, 200);
    assert.equal(goodStatus.json.project.status, 'Completed');

    const beforeRevert = await api('/api/progress/summary', { token: tokenA });
    const revertedStatus = await api('/api/projects/saved/proj_alpha_1', {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'In-Progress' }
    });
    assert.equal(revertedStatus.status, 200);
    const afterRevert = await api('/api/progress/summary', { token: tokenA });
    assert.ok(afterRevert.json.totalHoursLogged < beforeRevert.json.totalHoursLogged);

    // Mark completed again cleanly before remaining telemetry checks
    await api('/api/projects/saved/proj_alpha_1', {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'Completed' }
    });

    // Progress telemetry reflects genuine logged actions
    const progressRes = await api('/api/progress/summary', { token: tokenA });
    assert.equal(progressRes.status, 200);
    assert.ok(progressRes.json.totalHoursLogged > 0);
    assert.equal(progressRes.json.projects.completed, 1);

    // Chat mentor requires non-empty input and persists messages
    const emptyChat = await api('/api/chat/send', {
      method: 'POST',
      token: tokenA,
      body: { message: '   ' }
    });
    assert.equal(emptyChat.status, 400);

    const sendChat = await api('/api/chat/send', {
      method: 'POST',
      token: tokenA,
      body: { message: 'What should I study next for backend interviews?' }
    });
    assert.equal(sendChat.status, 200);
    assert.ok(sendChat.json.assistantMessage.content.length > 20);

    // Cross-user isolation: Register User Beta and ensure zero access to Alpha's data
    const regB = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User Beta', email: 'beta@pathora.test', password: 'Password456!' }
    });
    assert.equal(regB.status, 201);
    const tokenB = regB.json.token;

    const betaSaved = await api('/api/projects/saved', { token: tokenB });
    assert.equal(betaSaved.status, 200);
    assert.equal(betaSaved.json.projects.length, 0);

    const betaMutateAlpha = await api('/api/projects/saved/proj_alpha_1', {
      method: 'PATCH',
      token: tokenB,
      body: { status: 'Planned' }
    });
    assert.equal(betaMutateAlpha.status, 404);

    const betaToggleAlphaTask = await api(`/api/roadmap/task/${firstTaskId}/toggle`, {
      method: 'POST',
      token: tokenB
    });
    assert.equal(betaToggleAlphaTask.status, 404);

    // Ecosystem: Learning Hub, YouTube/GitHub/Research/Opportunities, Integrations & Resource-to-Roadmap
    const hubFeed = await api('/api/learning-hub/feed', { token: tokenA });
    assert.equal(hubFeed.status, 200);
    assert.equal(hubFeed.json.categories.length, 10);
    assert.ok(hubFeed.json.resources.length > 5);

    const badUrlSave = await api('/api/learning-hub/save', {
      method: 'POST',
      token: tokenA,
      body: { id: 'bad_xss', title: 'XSS Test', url: 'javascript:alert(1)' }
    });
    assert.equal(badUrlSave.status, 400);

    const sampleRes = hubFeed.json.resources[0];
    const saveRes = await api('/api/learning-hub/save', {
      method: 'POST',
      token: tokenA,
      body: sampleRes
    });
    assert.equal(saveRes.status, 201);

    const toggleHubRes = await api(`/api/learning-hub/saved/${sampleRes.id}/toggle`, {
      method: 'POST',
      token: tokenA
    });
    assert.equal(toggleHubRes.status, 200);
    assert.equal(toggleHubRes.json.resource.completed, true);

    // Add resource directly into Alpha's active roadmap
    const addToRoadmap = await api(`/api/learning-hub/saved/${sampleRes.id}/add-to-roadmap`, {
      method: 'POST',
      token: tokenA,
      body: sampleRes
    });
    assert.equal(addToRoadmap.status, 200);
    assert.equal(addToRoadmap.json.savedResource.addedToRoadmap, true);
    assert.ok(addToRoadmap.json.roadmap.totalTasksCount > roadmapRes.json.roadmap.totalTasksCount);

    // Cross-user isolation on saved resources
    const betaHub = await api('/api/learning-hub/feed', { token: tokenB });
    assert.equal(betaHub.status, 200);
    assert.equal(betaHub.json.savedResources.length, 0);

    const betaToggleAlphaRes = await api(`/api/learning-hub/saved/${sampleRes.id}/toggle`, {
      method: 'POST',
      token: tokenB
    });
    assert.equal(betaToggleAlphaRes.status, 404);

    // Integrations status endpoint exposes zero secrets
    const integRes = await api('/api/integrations/status', { token: tokenA });
    assert.equal(integRes.status, 200);
    assert.ok(integRes.json.integrations.some((i) => i.id === 'gemini'));
    assert.ok(integRes.json.integrations.some((i) => i.id === 'youtube'));
    assert.equal(integRes.text.includes('AIza'), false);

    // YouTube honest fallback (since YOUTUBE_API_KEY empty in test env)
    const ytRes = await api('/api/learning-hub/youtube?q=react', { token: tokenA });
    assert.equal(ytRes.status, 200);
    assert.equal(ytRes.json.isLive, false);
    assert.ok(ytRes.json.items.length >= 2);

    // Mentor Mode test
    const modeChat = await api('/api/chat/send', {
      method: 'POST',
      token: tokenA,
      body: { message: 'Prep me for backend interviews', mode: 'Interview Preparation' }
    });
    assert.equal(modeChat.status, 200);
    assert.equal(modeChat.json.assistantMessage.mode, 'Interview Preparation');
    assert.ok(Array.isArray(modeChat.json.assistantMessage.suggestedResources));
  });

  test('Contact form validation, honeypot drop, database persistence, and rate limiting', async () => {
    const invalidContact = await api('/api/contact', {
      method: 'POST',
      body: { name: 'A', email: 'bad', message: 'short' }
    });
    assert.equal(invalidContact.status, 400);

    const honeypot = await api('/api/contact', {
      method: 'POST',
      body: { name: 'Bot', email: 'bot@spam.test', message: 'Buy something now please', website: 'http://spam.link' }
    });
    assert.equal(honeypot.status, 200);

    const valid = await api('/api/contact', {
      method: 'POST',
      body: {
        name: 'Student Evaluator',
        email: 'evaluator@university.edu',
        topic: 'Product Feedback',
        message: 'Testing the contact persistence endpoint cleanly.'
      }
    });
    assert.equal(valid.status, 201);
    assert.ok(valid.json.submissionId);
    assert.equal(valid.json.emailDispatched, false);

    // Verify stored in filestore and honeypot was NOT saved
    const raw = JSON.parse(fs.readFileSync(tempDbPath, 'utf8'));
    assert.equal(raw.contacts.length, 1);
    assert.equal(raw.contacts[0].email, 'evaluator@university.edu');

    // Trigger contactLimiter (max: 5 per window; we already sent 3, so 4th & 5th succeed/400 and 6th+ gets 429)
    await api('/api/contact', { method: 'POST', body: { name: 'R4', email: 'r4@test.edu', message: 'Request four message here.' } });
    await api('/api/contact', { method: 'POST', body: { name: 'R5', email: 'r5@test.edu', message: 'Request five message here.' } });
    const limited = await api('/api/contact', { method: 'POST', body: { name: 'R6', email: 'r6@test.edu', message: 'Should trigger 429 rate limit.' } });
    assert.equal(limited.status, 429);
    assert.ok(limited.headers.get('retry-after'));
  });

  test('Account deletion requires authentication, explicit confirmation, deletes all user data, and enforces cross-user protection', async () => {
    // 1. Unauthenticated request rejected
    const unauth = await api('/api/auth/account', {
      method: 'DELETE',
      body: { confirmation: 'DELETE' }
    });
    assert.equal(unauth.status, 401);

    // 2. Register user A and User B
    const userA = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User A', email: 'usera.delete@test.edu', password: 'Password123!' }
    });
    assert.equal(userA.status, 201);
    const tokenA = userA.json.token;
    const userIdA = userA.json.user.id;

    const userB = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'User B', email: 'userb.keep@test.edu', password: 'Password123!' }
    });
    assert.equal(userB.status, 201);
    const tokenB = userB.json.token;
    const userIdB = userB.json.user.id;

    // Seed data for User A: profile
    await api('/api/profile/onboarding', {
      method: 'POST',
      token: tokenA,
      body: {
        educationLevel: 'Undergraduate',
        degree: 'B.Tech',
        branch: 'CSE',
        interests: ['Web Development'],
        skills: [{ name: 'React', level: 'Beginner' }],
        targetCareer: 'Full Stack Developer',
        weeklyHours: 10
      }
    });

    // 3. User A sends DELETE without explicit 'DELETE' keyword
    const badConfirm = await api('/api/auth/account', {
      method: 'DELETE',
      token: tokenA,
      body: { confirmation: 'yes' }
    });
    assert.equal(badConfirm.status, 400);

    // 4. User A deletes their account cleanly with explicit confirmation
    const deletedA = await api('/api/auth/account', {
      method: 'DELETE',
      token: tokenA,
      body: { confirmation: 'DELETE' }
    });
    assert.equal(deletedA.status, 200);
    assert.equal(deletedA.json.success, true);

    // 5. User A account is gone from database; cannot fetch /api/auth/me
    const meA = await api('/api/auth/me', { token: tokenA });
    assert.equal(meA.status, 404);

    // 6. User B is unaffected (cross-user protection)
    const meB = await api('/api/auth/me', { token: tokenB });
    assert.equal(meB.status, 200);
    assert.equal(meB.json.user.id, userIdB);
  });
});
