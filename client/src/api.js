/**
 * PATHORA — Central API Client
 */

const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('pathora_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = getAuthHeaders();

  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if ((response.status === 401 || response.status === 403) && !endpoint.startsWith('/auth/')) {
      localStorage.removeItem('pathora_token');
      localStorage.removeItem('pathora_user');
      window.dispatchEvent(new CustomEvent('pathora:unauthorized'));
    }
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  async getHealth() {
    return request('/health');
  },

  // Auth
  async register(name, email, password) {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    if (res.token) {
      localStorage.setItem('pathora_token', res.token);
      localStorage.setItem('pathora_user', JSON.stringify(res.user));
    }
    return res;
  },

  async login(email, password) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.token) {
      localStorage.setItem('pathora_token', res.token);
      localStorage.setItem('pathora_user', JSON.stringify(res.user));
    }
    return res;
  },

  async demoLogin() {
    const res = await request('/auth/demo-login', {
      method: 'POST'
    });
    if (res.token) {
      localStorage.setItem('pathora_token', res.token);
      localStorage.setItem('pathora_user', JSON.stringify(res.user));
    }
    return res;
  },

  async getMe() {
    return request('/auth/me');
  },

  async deleteAccount(confirmation = 'DELETE') {
    const res = await request('/auth/account', {
      method: 'DELETE',
      body: JSON.stringify({ confirmation })
    });
    this.logout();
    return res;
  },

  logout() {
    localStorage.removeItem('pathora_token');
    localStorage.removeItem('pathora_user');
  },

  getCurrentUser() {
    try {
      const u = localStorage.getItem('pathora_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('pathora_user', JSON.stringify(user));
    }
  },

  // Profile & Onboarding
  async getProfile() {
    return request('/profile');
  },

  async submitOnboarding(profileData) {
    const res = await request('/profile/onboarding', {
      method: 'POST',
      body: JSON.stringify(profileData)
    });
    if (res.user) {
      this.setCurrentUser(res.user);
    }
    return res;
  },

  async updateProfile(profileData) {
    return request('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },

  // Career Discovery & Skill Gap
  async getCareerRecommendations() {
    return request('/career/recommendations');
  },

  async getSkillGap(targetCareer, skills) {
    return request('/career/skill-gap', {
      method: 'POST',
      body: JSON.stringify({ targetCareer, skills })
    });
  },

  async selectTargetCareer(targetCareer) {
    return request('/career/select', {
      method: 'POST',
      body: JSON.stringify({ targetCareer })
    });
  },

  // Roadmap
  async getRoadmap() {
    return request('/roadmap');
  },

  async generateRoadmap(options = {}) {
    return request('/roadmap/generate', {
      method: 'POST',
      body: JSON.stringify(options)
    });
  },

  async toggleRoadmapTask(taskId) {
    return request(`/roadmap/task/${taskId}/toggle`, {
      method: 'POST'
    });
  },

  // Today's Mission
  async getTodayMission() {
    return request('/mission/today');
  },

  async generateTodayMission(dailyHours) {
    return request('/mission/generate', {
      method: 'POST',
      body: JSON.stringify({ dailyHours })
    });
  },

  async toggleMissionTask(taskId) {
    return request(`/mission/task/${taskId}/toggle`, {
      method: 'POST'
    });
  },

  // Projects
  async getProjectRecommendations() {
    return request('/projects/recommendations');
  },

  async getSavedProjects() {
    return request('/projects/saved');
  },

  async saveProject(project) {
    return request('/projects/save', {
      method: 'POST',
      body: JSON.stringify(project)
    });
  },

  async updateProjectStatus(projectId, status) {
    return request(`/projects/saved/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async removeSavedProject(projectId) {
    return request(`/projects/saved/${projectId}`, {
      method: 'DELETE'
    });
  },

  // Progress Summary
  async getProgressSummary() {
    return request('/progress/summary');
  },

  // AI Mentor
  async getChatHistory() {
    return request('/chat/history');
  },

  async sendChatMessage(message, mode = 'Career Guidance', language = 'English') {
    return request('/chat/send', {
      method: 'POST',
      body: JSON.stringify({ message, mode, language })
    });
  },

  // Learning Hub & Ecosystem Integrations
  async getLearningHubFeed(params = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.difficulty && params.difficulty !== 'All') qs.set('difficulty', params.difficulty);
    if (params.platform && params.platform !== 'All') qs.set('platform', params.platform);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/learning-hub/feed${suffix}`);
  },

  async searchYouTube(params = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.skill) qs.set('skill', params.skill);
    return request(`/learning-hub/youtube?${qs.toString()}`);
  },

  async searchGitHub(params = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.skill) qs.set('skill', params.skill);
    if (params.difficulty && params.difficulty !== 'All') qs.set('difficulty', params.difficulty);
    return request(`/learning-hub/github?${qs.toString()}`);
  },

  async researchLearningTopic(query) {
    return request('/learning-hub/research', {
      method: 'POST',
      body: JSON.stringify({ query })
    });
  },

  async findOpportunities(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') qs.set(k, v);
    });
    return request(`/learning-hub/opportunities?${qs.toString()}`);
  },

  async saveLearningResource(resource) {
    return request('/learning-hub/save', {
      method: 'POST',
      body: JSON.stringify(resource)
    });
  },

  async toggleLearningResourceCompleted(resourceId) {
    return request(`/learning-hub/saved/${encodeURIComponent(resourceId)}/toggle`, {
      method: 'POST'
    });
  },

  async removeSavedLearningResource(resourceId) {
    return request(`/learning-hub/saved/${encodeURIComponent(resourceId)}`, {
      method: 'DELETE'
    });
  },

  async addLearningResourceToRoadmap(resource) {
    return request(`/learning-hub/saved/${encodeURIComponent(resource.id)}/add-to-roadmap`, {
      method: 'POST',
      body: JSON.stringify(resource)
    });
  },

  async recordResourceView(resource) {
    return request('/learning-hub/view', {
      method: 'POST',
      body: JSON.stringify(resource)
    });
  },

  async getIntegrationsStatus() {
    return request('/integrations/status');
  },

  // Public Contact Inquiry
  async submitContact(payload) {
    return request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};
