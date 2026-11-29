import { ENV, hasConfiguredKey } from '../config/env.js';
import { isSafeHttpUrl, sanitizePlainText } from '../utils/validators.js';
import { isLiveAIConfigured, synthesizeTextWithGemini } from './aiService.js';

// In-memory TTL cache to prevent upstream provider rate-limit exhaustion
const cache = new Map();
const CACHE_TTL_MS = 8 * 60 * 1000;

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data, ttl = CACHE_TTL_MS) {
  if (cache.size > 120) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + ttl });
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const LEARNING_CATEGORIES = [
  'Web Development',
  'AI and Machine Learning',
  'Data Science',
  'Programming Languages',
  'Cloud and DevOps',
  'Cybersecurity',
  'UI/UX',
  'Interview Preparation',
  'Aptitude',
  'Career Development'
];

// Curated verified official/public catalog (zero fabricated ratings, views, or prices)
const CURATED_CATALOG = [
  {
    id: 'cur_mdn_web',
    title: 'MDN Web Docs — Modern JavaScript & Web APIs',
    platform: 'MDN Web Docs',
    category: 'Web Development',
    skill: 'JavaScript / TypeScript',
    difficulty: 'Beginner',
    estimatedTime: 'Self-paced Reference',
    pricingType: 'Free',
    description: 'Authoritative browser standards, DOM manipulation, Promises, async/await, and Fetch API documentation.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    sourceType: 'curated'
  },
  {
    id: 'cur_react_docs',
    title: 'React Official Interactive Documentation (react.dev)',
    platform: 'Official Documentation',
    category: 'Web Development',
    skill: 'React.js',
    difficulty: 'Beginner',
    estimatedTime: '6–10 hours',
    pricingType: 'Free',
    description: 'Hook mental models, state architecture, effects synchronization, and interactive sandboxes.',
    url: 'https://react.dev/learn',
    sourceType: 'curated'
  },
  {
    id: 'cur_node_learn',
    title: 'Node.js Official Learn Portal & REST Patterns',
    platform: 'Official Documentation',
    category: 'Web Development',
    skill: 'Node.js & Express',
    difficulty: 'Intermediate',
    estimatedTime: '4–6 hours',
    pricingType: 'Free',
    description: 'Asynchronous event loop, HTTP modules, Express patterns, and server security practices.',
    url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
    sourceType: 'curated'
  },
  {
    id: 'cur_fullstackopen',
    title: 'Full Stack Open — University of Helsinki',
    platform: 'Online Course',
    category: 'Web Development',
    skill: 'Full Stack Web',
    difficulty: 'Intermediate',
    estimatedTime: '8–12 weeks',
    pricingType: 'Free',
    description: 'Production SPA development with React, Node.js, Express, MongoDB, testing, and TypeScript.',
    url: 'https://fullstackopen.com/en/',
    sourceType: 'curated'
  },
  {
    id: 'cur_kaggle_ml',
    title: 'Kaggle Learn — Intro to Machine Learning & Pandas',
    platform: 'Interactive Course',
    category: 'AI and Machine Learning',
    skill: 'Python / ML',
    difficulty: 'Beginner',
    estimatedTime: '4–6 hours',
    pricingType: 'Free',
    description: 'Hands-on browser notebooks covering decision trees, validation splits, and feature engineering.',
    url: 'https://www.kaggle.com/learn',
    sourceType: 'curated'
  },
  {
    id: 'cur_fastai_dl',
    title: 'Practical Deep Learning for Coders (fast.ai)',
    platform: 'Online Course',
    category: 'AI and Machine Learning',
    skill: 'Deep Learning / PyTorch',
    difficulty: 'Intermediate',
    estimatedTime: '8 weeks',
    pricingType: 'Free',
    description: 'Top-down PyTorch course covering computer vision, tabular models, NLP, and deployment.',
    url: 'https://course.fast.ai/',
    sourceType: 'curated'
  },
  {
    id: 'cur_pg_exercises',
    title: 'PostgreSQL Exercises & Query Practice',
    platform: 'Coding Practice',
    category: 'Data Science',
    skill: 'SQL / Databases',
    difficulty: 'Beginner',
    estimatedTime: '5 hours',
    pricingType: 'Free',
    description: 'Interactive SQL joins, window functions, aggregation challenges, and immediate query grading.',
    url: 'https://pgexercises.com/',
    sourceType: 'curated'
  },
  {
    id: 'cur_ts_handbook',
    title: 'TypeScript Official Handbook',
    platform: 'Official Documentation',
    category: 'Programming Languages',
    skill: 'TypeScript',
    difficulty: 'Intermediate',
    estimatedTime: '4–8 hours',
    pricingType: 'Free',
    description: 'Static typing, generics, narrowing, utility types, and strict compiler configuration.',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    sourceType: 'curated'
  },
  {
    id: 'cur_python_docs',
    title: 'Python 3 Official Tutorial',
    platform: 'Official Documentation',
    category: 'Programming Languages',
    skill: 'Python',
    difficulty: 'Beginner',
    estimatedTime: '6 hours',
    pricingType: 'Free',
    description: 'Data structures, modules, virtual environments, file I/O, and standard library foundations.',
    url: 'https://docs.python.org/3/tutorial/',
    sourceType: 'curated'
  },
  {
    id: 'cur_docker_docs',
    title: 'Docker Official Getting Started Guide',
    platform: 'Official Documentation',
    category: 'Cloud and DevOps',
    skill: 'Docker & Containers',
    difficulty: 'Beginner',
    estimatedTime: '3–4 hours',
    pricingType: 'Free',
    description: 'Containerization fundamentals, Dockerfiles, Compose multi-container stacks, and volume mounts.',
    url: 'https://docs.docker.com/get-started/',
    sourceType: 'curated'
  },
  {
    id: 'cur_aws_skillbuilder',
    title: 'AWS Skill Builder — Cloud Practitioner Essentials',
    platform: 'Certification Portal',
    category: 'Cloud and DevOps',
    skill: 'Cloud Architecture',
    difficulty: 'Beginner',
    estimatedTime: '6 hours',
    pricingType: 'Freemium',
    description: 'Core AWS compute, IAM access control, S3 storage, and networking foundations (exam voucher paid separately).',
    url: 'https://explore.skillbuilder.aws/learn',
    sourceType: 'curated'
  },
  {
    id: 'cur_owasp_top10',
    title: 'OWASP Top 10 & API Security Project',
    platform: 'Official Documentation',
    category: 'Cybersecurity',
    skill: 'Application Security',
    difficulty: 'Intermediate',
    estimatedTime: '4–6 hours',
    pricingType: 'Free',
    description: 'Broken access control, injection prevention, rate limiting, and API security verification checklists.',
    url: 'https://owasp.org/www-project-top-ten/',
    sourceType: 'curated'
  },
  {
    id: 'cur_portswigger_academy',
    title: 'PortSwigger Web Security Academy Labs',
    platform: 'Coding Practice',
    category: 'Cybersecurity',
    skill: 'Security Testing',
    difficulty: 'Intermediate',
    estimatedTime: 'Self-paced Labs',
    pricingType: 'Free',
    description: 'Free interactive labs on XSS, SQL injection, CSRF, JWT validation, and authentication flaws.',
    url: 'https://portswigger.net/web-security',
    sourceType: 'curated'
  },
  {
    id: 'cur_figma_learn',
    title: 'Figma Learn — Design Systems & Auto Layout',
    platform: 'Official Documentation',
    category: 'UI/UX',
    skill: 'Figma & UI Systems',
    difficulty: 'Beginner',
    estimatedTime: '4 hours',
    pricingType: 'Free',
    description: 'Component variants, responsive Auto Layout constraints, prototyping, and handoff specs.',
    url: 'https://help.figma.com/hc/en-us/categories/360002051613',
    sourceType: 'curated'
  },
  {
    id: 'cur_neetcode_practice',
    title: 'NeetCode Roadmap & Interview Patterns',
    platform: 'Interview Preparation',
    category: 'Interview Preparation',
    skill: 'Algorithms & DSA',
    difficulty: 'Intermediate',
    estimatedTime: '8–12 weeks',
    pricingType: 'Freemium',
    description: 'Structured sequence of graph, DP, sliding-window, and tree interview patterns.',
    url: 'https://neetcode.io/roadmap',
    sourceType: 'curated'
  },
  {
    id: 'cur_sysdesign_primer',
    title: 'System Design Primer (GitHub Open Source)',
    platform: 'GitHub Repository',
    category: 'Interview Preparation',
    skill: 'System Design',
    difficulty: 'Advanced',
    estimatedTime: '2–4 weeks',
    pricingType: 'Free',
    description: 'Caching, load balancing, indexing, sharding, CAP theorem, and distributed interview diagrams.',
    url: 'https://github.com/donnemartin/system-design-primer',
    sourceType: 'curated'
  },
  {
    id: 'cur_aptitude_cs50',
    title: 'Harvard CS50x — Problem Solving & Algorithmic Thinking',
    platform: 'Online Course',
    category: 'Aptitude',
    skill: 'Computer Science Foundations',
    difficulty: 'Beginner',
    estimatedTime: '11 weeks',
    pricingType: 'Free',
    description: 'Foundational computational thinking, memory models, data structures, and problem decomposition.',
    url: 'https://cs50.harvard.edu/x/',
    sourceType: 'curated'
  },
  {
    id: 'cur_techinterview_handbook',
    title: 'Tech Interview Handbook — Resume & Behavioral Prep',
    platform: 'Career Resource',
    category: 'Career Development',
    skill: 'Resume & Behavioral Prep',
    difficulty: 'Beginner',
    estimatedTime: '3 hours',
    pricingType: 'Free',
    description: 'Practical guides on engineering resume formatting, STAR interview framing, and recruiter screening.',
    url: 'https://www.techinterviewhandbook.org/',
    sourceType: 'curated'
  }
];

function computeRecommendationScore(item, targetCareer, missingNames, developingNames, interests) {
  const text = `${item.title} ${item.skill} ${item.category} ${item.description}`.toLowerCase();
  let score = 0;
  let matchReason = `Aligns with core foundations in ${item.category}.`;

  for (const m of missingNames) {
    const token = m.toLowerCase().split(/[\s/]+/)[0];
    if (token && text.includes(token)) {
      score += 5;
      matchReason = `Targets your missing priority skill: ${m}.`;
      break;
    }
  }
  for (const d of developingNames) {
    const token = d.toLowerCase().split(/[\s/]+/)[0];
    if (token && text.includes(token)) {
      score += 3;
      if (score === 3) matchReason = `Strengthens your developing skill: ${d}.`;
      break;
    }
  }
  if (targetCareer) {
    const tokens = targetCareer.toLowerCase().split(/[\s/]+/);
    if (tokens.some((t) => t.length > 2 && text.includes(t))) {
      score += 2;
    }
  }
  for (const intr of interests || []) {
    if (text.includes(intr.toLowerCase())) score += 1;
  }
  return { score, matchReason };
}

export function getPersonalizedLearningHub({
  profile = {},
  skillGap = null,
  roadmap = null,
  savedResources = [],
  recentResources = [],
  query = '',
  category = 'All',
  difficulty = 'All',
  platform = 'All'
}) {
  const missingNames = (skillGap?.missingSkills || []).map((s) => s.name);
  const developingNames = (skillGap?.developingSkills || []).map((s) => s.name);
  const targetCareer =
    profile.targetCareer && !profile.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
      ? profile.targetCareer
      : 'Full Stack Developer';

  const savedMap = new Map(savedResources.map((s) => [s.id, s]));

  const annotated = CURATED_CATALOG.map((item) => {
    const { score, matchReason } = computeRecommendationScore(
      item,
      targetCareer,
      missingNames,
      developingNames,
      profile.interests
    );
    const savedRecord = savedMap.get(item.id);
    return {
      ...item,
      relevanceScore: score,
      whyRecommended: matchReason,
      isSaved: Boolean(savedRecord),
      completed: Boolean(savedRecord?.completed),
      addedToRoadmap: Boolean(savedRecord?.addedToRoadmap)
    };
  });

  const q = query.trim().toLowerCase();
  const filtered = annotated
    .filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (platform !== 'All' && !item.platform.toLowerCase().includes(platform.toLowerCase())) return false;
      if (q) {
        const hay = `${item.title} ${item.skill} ${item.description} ${item.platform} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  const recommendedForGaps = [...annotated]
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 6);

  return {
    categories: LEARNING_CATEGORIES,
    targetCareer,
    missingSkills: missingNames,
    nextRoadmapTopic: roadmap?.phases?.[0]?.weeks?.[0]?.topic || null,
    resources: filtered,
    recommendedForGaps,
    savedResources,
    recentResources
  };
}

// ============================================================================
// YOUTUBE DISCOVERY (Real API when YOUTUBE_API_KEY configured; transparent fallback)
// ============================================================================
export async function searchYouTubeResources({ query = '', skill = '', targetCareer = 'Full Stack Developer' }) {
  const searchQuery = (query || skill || `${targetCareer} tutorial`)
    .replace(/[&\/(),]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  const cacheKey = `yt:${searchQuery.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  if (hasConfiguredKey(ENV.YOUTUBE_API_KEY)) {
    try {
      const apiUrl = new URL('https://www.googleapis.com/youtube/v3/search');
      apiUrl.searchParams.set('part', 'snippet');
      apiUrl.searchParams.set('q', `${searchQuery} programming course tutorial`);
      apiUrl.searchParams.set('type', 'video,playlist');
      apiUrl.searchParams.set('maxResults', '6');
      apiUrl.searchParams.set('safeSearch', 'strict');
      apiUrl.searchParams.set('key', ENV.YOUTUBE_API_KEY);

      const data = await fetchJsonWithTimeout(apiUrl.toString());
      const items = (data.items || [])
        .map((item) => {
          const videoId = item.id?.videoId;
          const playlistId = item.id?.playlistId;
          const url = videoId
            ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
            : playlistId
              ? `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`
              : '';
          const thumb = item.snippet?.thumbnails?.medium?.url || '';
          if (!isSafeHttpUrl(url)) return null;

          return {
            id: `yt_${videoId || playlistId}`,
            title: sanitizePlainText(item.snippet?.title, 160),
            platform: 'YouTube',
            category: 'Web Development',
            skill: sanitizePlainText(skill || searchQuery, 60),
            difficulty: 'Beginner',
            estimatedTime: playlistId ? 'Playlist Series' : 'Video Tutorial',
            pricingType: 'Free',
            channelTitle: sanitizePlainText(item.snippet?.channelTitle, 80),
            thumbnailUrl: isSafeHttpUrl(thumb) && thumb.includes('ytimg.com') ? thumb : null,
            description: sanitizePlainText(item.snippet?.description, 260),
            url,
            whyRecommended: `Live YouTube Data API v3 match for "${searchQuery}".`,
            sourceType: 'youtube-api'
          };
        })
        .filter(Boolean);

      const result = {
        isLive: true,
        sourceMode: 'youtube-data-api-v3',
        notice: 'Live educational results fetched from YouTube Data API v3.',
        query: searchQuery,
        items
      };
      setCached(cacheKey, result);
      return result;
    } catch (err) {
      console.warn('YouTube Data API lookup failed:', err.message);
    }
  }

  // Honest fallback: curated search query URLs without fabricating video IDs or view counts
  const directLinks = [
    {
      id: `yt_search_full_${encodeURIComponent(searchQuery).slice(0, 24)}`,
      title: `YouTube Full Course Search: "${searchQuery}"`,
      platform: 'YouTube Search',
      category: 'Career Development',
      skill: sanitizePlainText(skill || searchQuery, 60),
      difficulty: 'Beginner',
      estimatedTime: 'Search Portal',
      pricingType: 'Free',
      thumbnailUrl: null,
      description: `Direct filtered YouTube search results for full-length "${searchQuery}" courses and walkthroughs.`,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery + ' full course')}&sp=EgIYAg%253D%253D`,
      whyRecommended: `YouTube Data API key is not configured — opens genuine YouTube results for "${searchQuery}".`,
      sourceType: 'youtube-search-link'
    },
    {
      id: `yt_search_playlist_${encodeURIComponent(searchQuery).slice(0, 24)}`,
      title: `YouTube Playlist Search: "${searchQuery}" Series`,
      platform: 'YouTube Playlists',
      category: 'Career Development',
      skill: sanitizePlainText(skill || searchQuery, 60),
      difficulty: 'Intermediate',
      estimatedTime: 'Playlist Search',
      pricingType: 'Free',
      thumbnailUrl: null,
      description: `Browse structured multi-part playlists on YouTube for "${searchQuery}".`,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery + ' playlist')}&sp=EgIQAw%253D%253D`,
      whyRecommended: 'Useful for structured week-by-week video series.',
      sourceType: 'youtube-search-link'
    },
    {
      id: `yt_fcc_org`,
      title: 'freeCodeCamp.org Official YouTube Channel',
      platform: 'YouTube Channel',
      category: 'Programming Languages',
      skill: sanitizePlainText(skill || targetCareer, 60),
      difficulty: 'Beginner',
      estimatedTime: 'Open Channel',
      pricingType: 'Free',
      thumbnailUrl: null,
      description: 'Ad-free university-style full software engineering, AI/ML, SQL, and cloud courses.',
      url: `https://www.youtube.com/@freecodecamp/search?query=${encodeURIComponent(searchQuery)}`,
      whyRecommended: 'Verified free non-profit engineering curriculum channel.',
      sourceType: 'curated'
    }
  ];

  const fallback = {
    isLive: false,
    sourceMode: 'curated-and-search-links',
    notice: 'YOUTUBE_API_KEY is not configured on the server. Showing safe direct YouTube search portals without API scraping.',
    query: searchQuery,
    items: directLinks
  };
  setCached(cacheKey, fallback, 2 * 60 * 1000);
  return fallback;
}

// ============================================================================
// GITHUB DISCOVERY (Live Public REST API + Optional GITHUB_TOKEN)
// ============================================================================
function estimateRepoDifficulty(stars, topics = [], queryTier = 'All') {
  if (queryTier !== 'All') return queryTier;
  const lowerTopics = topics.map((t) => t.toLowerCase());
  if (lowerTopics.some((t) => t.includes('beginner') || t.includes('starter') || t.includes('tutorial'))) {
    return 'Beginner';
  }
  if (stars > 12000 || lowerTopics.some((t) => t.includes('distributed') || t.includes('kubernetes') || t.includes('architecture'))) {
    return 'Advanced';
  }
  return 'Intermediate';
}

export async function searchGitHubRepos({
  query = '',
  skill = '',
  targetCareer = 'Full Stack Developer',
  difficulty = 'All'
}) {
  const rawTopic = (query || skill || targetCareer || 'fullstack project').trim();
  const cleanTopic = rawTopic
    .replace(/[&\/(),]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  const tierHint = difficulty === 'Beginner' ? ' beginner starter' : difficulty === 'Advanced' ? ' architecture' : '';
  const searchQuery = `${cleanTopic}${tierHint}`.trim();
  const cacheKey = `gh:${searchQuery.toLowerCase()}:${difficulty}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const runGhQuery = async (qStr) => {
      const apiUrl = new URL('https://api.github.com/search/repositories');
      apiUrl.searchParams.set('q', qStr);
      apiUrl.searchParams.set('sort', 'stars');
      apiUrl.searchParams.set('order', 'desc');
      apiUrl.searchParams.set('per_page', '6');

      const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Pathora-AI-Career-Navigator'
      };
      if (hasConfiguredKey(ENV.GITHUB_TOKEN)) {
        headers.Authorization = `Bearer ${ENV.GITHUB_TOKEN}`;
      }
      return fetchJsonWithTimeout(apiUrl.toString(), { headers });
    };

    let data = await runGhQuery(`${searchQuery} stars:>50`);
    if (!data.items || data.items.length === 0) {
      const broader = cleanTopic.split(' ').slice(0, 2).join(' ');
      data = await runGhQuery(`${broader} stars:>20`);
    }
    const items = (data.items || [])
      .map((repo) => {
        if (!isSafeHttpUrl(repo.html_url)) return null;
        const topics = Array.isArray(repo.topics) ? repo.topics.slice(0, 5).map((t) => sanitizePlainText(t, 32)) : [];
        const estDifficulty = estimateRepoDifficulty(Number(repo.stargazers_count || 0), topics, difficulty);
        return {
          id: `gh_${repo.id}`,
          title: sanitizePlainText(repo.full_name || repo.name, 140),
          url: repo.html_url,
          platform: 'GitHub',
          category: 'Career Development',
          skill: sanitizePlainText(repo.language || cleanTopic, 50),
          language: sanitizePlainText(repo.language || 'Multi-language', 40),
          stars: Number(repo.stargazers_count) || 0,
          topics,
          difficulty: estDifficulty,
          difficultyLabel: `Pathora Estimate: ${estDifficulty}`,
          estimatedTime: 'Open-Source Study / Build',
          pricingType: 'Free',
          description: sanitizePlainText(repo.description || 'Open-source repository retrieved from GitHub Search API.', 320),
          portfolioUse: `Inspect folder structure and issues; build a focused mini-clone or contribute a tested PR aligned with ${targetCareer}.`,
          whyRecommended: `Live GitHub API match relevant to ${cleanTopic}.`,
          sourceType: 'github-api'
        };
      })
      .filter(Boolean);

    const payload = {
      isLive: true,
      tokenAuthenticated: hasConfiguredKey(ENV.GITHUB_TOKEN),
      notice: `Live repository results retrieved from GitHub Search REST API${hasConfiguredKey(ENV.GITHUB_TOKEN) ? ' (authenticated quota)' : ' (public rate-limited access)'}.`,
      query: cleanTopic,
      items
    };
    setCached(cacheKey, payload);
    return payload;
  } catch (err) {
    console.warn('GitHub Search API failed:', err.message);
    return {
      isLive: false,
      tokenAuthenticated: false,
      notice: 'GitHub Search API is temporarily unavailable or rate-limited. Showing direct GitHub search links and verified open-source repos.',
      query: cleanTopic,
      items: [
        {
          id: 'gh_fallback_roadmap',
          title: 'kamranahmedse/developer-roadmap',
          url: 'https://github.com/kamranahmedse/developer-roadmap',
          platform: 'GitHub',
          category: 'Career Development',
          skill: 'Engineering Architecture',
          language: 'TypeScript',
          stars: null,
          topics: ['roadmap', 'career', 'learning'],
          difficulty: 'Beginner',
          difficultyLabel: 'Pathora Estimate: Beginner',
          estimatedTime: 'Reference',
          pricingType: 'Free',
          description: 'Interactive developer roadmaps, study guides, and community curriculum discussions.',
          portfolioUse: 'Cross-check industry topic checklists alongside your Pathora skill roadmap.',
          whyRecommended: 'Curated fallback reference while live GitHub search reconnects.',
          sourceType: 'curated'
        },
        {
          id: `gh_search_direct_${encodeURIComponent(cleanTopic).slice(0, 20)}`,
          title: `Search GitHub Repositories for "${cleanTopic}"`,
          url: `https://github.com/search?q=${encodeURIComponent(cleanTopic)}&type=repositories`,
          platform: 'GitHub Search',
          category: 'Career Development',
          skill: cleanTopic,
          language: 'Various',
          stars: null,
          topics: [],
          difficulty: difficulty === 'All' ? 'Intermediate' : difficulty,
          difficultyLabel: `Pathora Estimate: ${difficulty === 'All' ? 'Intermediate' : difficulty}`,
          estimatedTime: 'Explore Repos',
          pricingType: 'Free',
          description: `Open live repository search results directly on GitHub for "${cleanTopic}".`,
          portfolioUse: 'Filter by language and recent commits to study real codebases.',
          whyRecommended: 'Direct GitHub search portal fallback.',
          sourceType: 'github-search-link'
        }
      ]
    };
  }
}

// ============================================================================
// AI-POWERED RESOURCE RESEARCH (Tavily optional + GitHub + Curated + Gemini)
// ============================================================================
export async function researchLearningTopic({ query, profile = {}, skillGap = null }) {
  const cleanQuery = sanitizePlainText(query, 200);
  const targetCareer = profile.targetCareer && !profile.isCareerUnsure ? profile.targetCareer : 'Software Engineer';
  const missingNames = (skillGap?.missingSkills || []).map((s) => s.name);

  let externalSources = [];
  let liveSearchConfigured = hasConfiguredKey(ENV.TAVILY_API_KEY);
  let liveSearchUsed = false;

  if (liveSearchConfigured) {
    try {
      const tavilyData = await fetchJsonWithTimeout('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: ENV.TAVILY_API_KEY,
          query: cleanQuery,
          search_depth: 'basic',
          max_results: 5,
          include_answer: false
        })
      });
      externalSources = (tavilyData.results || [])
        .filter((r) => isSafeHttpUrl(r.url))
        .map((r, i) => ({
          id: `tav_${i}_${Date.now()}`,
          title: sanitizePlainText(r.title || 'Source Result', 160),
          url: r.url,
          platform: 'Web Source',
          category: 'Career Development',
          skill: cleanQuery.slice(0, 40),
          difficulty: 'Intermediate',
          estimatedTime: 'External Article',
          pricingType: 'Verify on provider',
          description: sanitizePlainText(r.content || '', 300),
          whyRecommended: 'Retrieved directly via live web search provider.',
          sourceType: 'live-web-search'
        }));
      liveSearchUsed = externalSources.length > 0;
    } catch (err) {
      console.warn('Tavily search failed:', err.message);
    }
  }

  // Pair with curated matching resources + live GitHub open-source hits cleanly
  const curatedMatches = CURATED_CATALOG.filter((c) =>
    `${c.title} ${c.skill} ${c.category} ${c.description}`.toLowerCase().includes(cleanQuery.toLowerCase().split(' ')[0] || '')
  ).slice(0, 3);

  const githubRes = await searchGitHubRepos({ query: cleanQuery, targetCareer, difficulty: 'All' });
  const githubTop = (githubRes.items || []).slice(0, 2);

  const directSearchLinks = [
    {
      id: `rs_google_${encodeURIComponent(cleanQuery).slice(0, 20)}`,
      title: `Google Search: "${cleanQuery}"`,
      url: `https://www.google.com/search?q=${encodeURIComponent(cleanQuery)}`,
      platform: 'External Search Link',
      category: 'Career Development',
      skill: cleanQuery.slice(0, 40),
      difficulty: 'Beginner',
      estimatedTime: 'Web Portal',
      pricingType: 'Verify on provider',
      description: `Open direct search results on Google for "${cleanQuery}".`,
      whyRecommended: 'Verify official docs and recent community tutorials directly.',
      sourceType: 'search-portal'
    },
    {
      id: `rs_yt_${encodeURIComponent(cleanQuery).slice(0, 20)}`,
      title: `YouTube Video Search: "${cleanQuery}"`,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanQuery)}`,
      platform: 'External Search Link',
      category: 'Career Development',
      skill: cleanQuery.slice(0, 40),
      difficulty: 'Beginner',
      estimatedTime: 'Video Portal',
      pricingType: 'Free',
      description: `Open video tutorials matching "${cleanQuery}" on YouTube.`,
      whyRecommended: 'Direct search portal without fabricated video claims.',
      sourceType: 'search-portal'
    }
  ];

  const allSources = [...externalSources, ...curatedMatches, ...githubTop];

  let aiExplanation = null;
  let aiExplanationIsLive = false;
  if (isLiveAIConfigured()) {
    const sourceContext = allSources
      .slice(0, 5)
      .map((s, idx) => `${idx + 1}. ${s.title} (${s.url}): ${s.description}`)
      .join('\n');
    const summaryPrompt = `Student targeting ${targetCareer} (missing skills: ${missingNames.join(', ') || 'none listed'}) asked: "${cleanQuery}".
Retrieved real sources below (DO NOT invent any additional URLs):
${sourceContext || 'No external web search provider configured; explain concepts directly and reference the official learning strategy.'}

Provide a clear, concise 3-part study breakdown: (1) How to approach this topic, (2) Which retrieved resource fits best, (3) A quick practical milestone.`;
    const geminiText = await synthesizeTextWithGemini(
      summaryPrompt,
      'You are Pathora Learning Researcher. Separate factual retrieved source details from your study explanation cleanly. Never invent URLs or prices.'
    );
    if (geminiText && geminiText.trim()) {
      aiExplanation = geminiText.trim();
      aiExplanationIsLive = true;
    }
  }

  if (!aiExplanation) {
    aiExplanation = `AI Study Breakdown (Adaptive Engine): For your goal (${targetCareer}), start with official reference material before jumping into large frameworks when studying "${cleanQuery}". Pair 1 structured tutorial with a small runnable sandbox or open-source repository from the retrieved GitHub/Curated sources below.${
      missingNames[0] ? ` Keep connecting this back to your priority skill gap in ${missingNames[0]}.` : ''
    }`;
  }

  return {
    query: cleanQuery,
    liveSearchConfigured,
    liveSearchUsed,
    searchNotice: liveSearchUsed
      ? 'Live web sources retrieved via Tavily Search API + live GitHub API.'
      : 'Live web search API (TAVILY_API_KEY) is not configured — showing verified curated official docs, live GitHub repositories, and direct search portal links.',
    aiExplanation,
    aiExplanationIsLive,
    sources: allSources,
    directSearchPortals: directSearchLinks
  };
}

// ============================================================================
// OPPORTUNITY FINDER (Remotive Live API + Honest External Opportunity Portals)
// ============================================================================
export async function findOpportunities({
  career = '',
  skill = '',
  location = '',
  workMode = 'All',
  type = 'All',
  experienceLevel = 'All'
}) {
  const effectiveCareer = (career || skill || 'software').trim();
  const cacheKey = `opp:${effectiveCareer.toLowerCase()}`;
  let liveJobs = getCached(cacheKey);
  let liveApiOk = false;

  if (!liveJobs && (type === 'All' || type === 'Job' || type === 'Remote' || type === 'Internship')) {
    try {
      const apiUrl = new URL('https://remotive.com/api/remote-jobs');
      apiUrl.searchParams.set('search', effectiveCareer.split(/[\/\s]+/)[0]);
      apiUrl.searchParams.set('limit', '12');

      const data = await fetchJsonWithTimeout(apiUrl.toString(), {
        headers: { 'User-Agent': 'Pathora-AI-Career-Navigator' }
      });

      liveJobs = (data.jobs || [])
        .filter((j) => isSafeHttpUrl(j.url))
        .map((j) => ({
          id: `rem_${j.id}`,
          title: sanitizePlainText(j.title, 140),
          organization: sanitizePlainText(j.company_name, 100),
          opportunityType: j.job_type === 'internship' ? 'Internship' : 'Full-Time / Remote Role',
          workMode: 'Remote',
          location: sanitizePlainText(j.candidate_required_location || 'Remote / Check Listing', 80),
          experienceHint: sanitizePlainText(j.category || 'Engineering', 60),
          tags: Array.isArray(j.tags) ? j.tags.slice(0, 4).map((t) => sanitizePlainText(t, 28)) : [],
          url: j.url,
          publishedAt: j.publication_date ? String(j.publication_date).split('T')[0] : '',
          isLiveSource: true,
          sourceLabel: 'Live Listing (Remotive Public API)'
        }));
      setCached(cacheKey, liveJobs);
      liveApiOk = true;
    } catch (err) {
      console.warn('Remotive public API failed:', err.message);
      liveJobs = [];
    }
  } else if (Array.isArray(liveJobs)) {
    liveApiOk = true;
  } else {
    liveJobs = [];
  }

  // Filter live results cleanly by location / skill / workMode / experienceLevel
  const qSkill = skill.trim().toLowerCase();
  const qLoc = location.trim().toLowerCase();
  const filteredLive = (liveJobs || []).filter((item) => {
    if (workMode === 'On-site') return false;
    if (type === 'Internship' && item.opportunityType !== 'Internship') return false;
    if (qLoc && !item.location.toLowerCase().includes(qLoc) && !item.location.toLowerCase().includes('anywhere')) {
      return false;
    }
    if (qSkill) {
      const text = `${item.title} ${item.tags.join(' ')} ${item.experienceHint}`.toLowerCase();
      if (!text.includes(qSkill)) return false;
    }
    if (experienceLevel === 'Entry / Student') {
      const lower = item.title.toLowerCase();
      if (lower.includes('senior') || lower.includes('staff') || lower.includes('principal') || lower.includes('lead')) {
        return false;
      }
    }
    return true;
  });

  // Honest external portals for Internships, Hackathons, Scholarships, and Regional / On-Site roles
  const encRole = encodeURIComponent(`${effectiveCareer} ${skill}`.trim());
  const encLoc = encodeURIComponent(location.trim() || 'India OR Remote');
  const portalDirectory = [
    {
      id: 'portal_linkedin_intern',
      title: `LinkedIn Search: ${effectiveCareer} ${type === 'All' ? 'Internships & Entry Roles' : type}`,
      organization: 'LinkedIn Jobs Portal',
      opportunityType: type === 'All' ? 'Internship / Entry-Level' : type,
      workMode: workMode === 'All' ? 'Remote & On-site' : workMode,
      location: location.trim() || 'Configurable on portal',
      url: `https://www.linkedin.com/jobs/search/?keywords=${encRole}&location=${encLoc}`,
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    },
    {
      id: 'portal_unstop',
      title: `Unstop: Student Hackathons, Competitions & Internships`,
      organization: 'Unstop',
      opportunityType: 'Hackathon / Internship',
      workMode: 'Online & Campus',
      location: 'India & Global',
      url: `https://unstop.com/hackathons?search=${encRole}`,
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    },
    {
      id: 'portal_devpost',
      title: `Devpost: Upcoming Engineering & AI Hackathons`,
      organization: 'Devpost',
      opportunityType: 'Hackathon',
      workMode: 'Virtual & In-Person',
      location: 'Global',
      url: `https://devpost.com/hackathons?search=${encRole}`,
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    },
    {
      id: 'portal_github_goodfirst',
      title: `GitHub Good First Issues: "${skill || effectiveCareer}"`,
      organization: 'GitHub Open Source',
      opportunityType: 'Open-Source Contribution',
      workMode: 'Remote',
      location: 'Global',
      url: `https://github.com/search?q=${encodeURIComponent((skill || effectiveCareer) + ' label:"good first issue" state:open')}&type=issues`,
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    },
    {
      id: 'portal_google_students',
      title: `Google Build Your Future — Student Scholarships & Internships`,
      organization: 'Google Careers / Students',
      opportunityType: 'Scholarship / Internship',
      workMode: 'Hybrid / On-site',
      location: 'Global',
      url: 'https://buildyourfuture.withgoogle.com/programs',
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    },
    {
      id: 'portal_wellfound',
      title: `Wellfound: Startup Engineering Roles (${effectiveCareer})`,
      organization: 'Wellfound',
      opportunityType: 'Startup / Entry-Level',
      workMode: 'Remote & On-site',
      location: location.trim() || 'Global',
      url: `https://wellfound.com/jobs?q=${encRole}`,
      isLiveSource: false,
      sourceLabel: 'External Portal Search Link'
    }
  ].filter((p) => {
    if (type === 'Hackathon' && !p.opportunityType.includes('Hackathon')) return false;
    if (type === 'Scholarship' && !p.opportunityType.includes('Scholarship')) return false;
    return true;
  });

  return {
    liveApiAvailable: liveApiOk,
    notice:
      'Live remote engineering roles are fetched from Remotive’s public JSON API. Internships, hackathons, scholarships, and regional postings link cleanly to verified external portals rather than scraping protected job boards.',
    liveListings: filteredLive.slice(0, 8),
    externalPortals: portalDirectory
  };
}
