/**
 * Pathora AI Service
 * Supports Google Gemini API with structured JSON outputs and a transparent,
 * career-specific Adaptive Engine when API credentials are unavailable.
 */

import { ENV } from '../config/env.js';

export const isLiveAIConfigured = () => {
  const key = ENV.GEMINI_API_KEY;
  return Boolean(key && key.length > 10 && !key.includes('your_key_here'));
};

async function callGemini(prompt, systemInstruction = '', jsonFormat = true) {
  if (!isLiveAIConfigured()) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const model = ENV.GEMINI_MODEL || 'gemini-3.8-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const body = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${systemInstruction ? systemInstruction + '\n\n' : ''}${prompt}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.4,
        topP: 0.95,
        ...(jsonFormat ? { responseMimeType: 'application/json' } : {})
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': ENV.GEMINI_API_KEY
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!response.ok) {
      console.warn(`Gemini API returned status ${response.status}; falling back to Demo Mode.`);
      return null;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    if (jsonFormat) {
      try {
        return JSON.parse(text);
      } catch {
        const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned);
      }
    }
    return text;
  } catch (err) {
    console.warn(`Gemini API error (${err.name === 'AbortError' ? 'timeout' : err.message}); using Demo Mode.`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// ============================================================================
// COMPREHENSIVE 10-CAREER BENCHMARK KNOWLEDGE BASE (For Demo Mode & Enrichment)
// ============================================================================

const CAREER_CATALOG = [
  {
    title: 'Full Stack Developer',
    interestTags: ['web development', 'software engineering', 'cloud computing'],
    keywordSkills: ['javascript', 'react', 'node', 'html', 'css', 'sql', 'mongodb', 'git', 'typescript'],
    description: 'Architects end-to-end web products, uniting interactive browser interfaces with resilient server APIs and databases.',
    difficulty: 'Moderate',
    outlook: 'High entry demand across startups & product companies',
    requiredSkills: ['JavaScript / TypeScript', 'React.js', 'Node.js & Express', 'PostgreSQL / MongoDB', 'Git & CI/CD', 'Docker & Deployment'],
    typicalResponsibilities: [
      'Build responsive, accessible React component architectures and client state flows',
      'Design and secure REST/GraphQL APIs with authentication and input validation',
      'Model relational and document schemas with indexing and query optimization',
      'Own features from wireframe and API contract through cloud deployment'
    ],
    recommendedNextStep: 'Ship a full-stack CRUD app with JWT auth, relational modeling, and automated deployment.'
  },
  {
    title: 'Frontend Developer',
    interestTags: ['web development', 'ui/ux', 'mobile development'],
    keywordSkills: ['html', 'css', 'javascript', 'react', 'tailwind', 'figma', 'typescript'],
    description: 'Crafts fast, accessible, interactive user interfaces and design systems where product craft meets software engineering.',
    difficulty: 'Beginner-Friendly',
    outlook: 'Strong demand for product-focused UI engineers',
    requiredSkills: ['HTML5 & Semantic Accessibility', 'Modern CSS & Tailwind', 'JavaScript ES6+', 'React & State Architecture', 'TypeScript', 'Web Performance & Testing'],
    typicalResponsibilities: [
      'Translate product designs into pixel-accurate, responsive React interfaces',
      'Optimize Core Web Vitals, bundle sizes, and client rendering performance',
      'Build reusable accessible component libraries with keyboard navigation',
      'Integrate client data-fetching layers with optimistic UI updates'
    ],
    recommendedNextStep: 'Build an interactive data-rich React app with filtering, keyboard shortcuts, and 95+ Lighthouse score.'
  },
  {
    title: 'Backend Developer',
    interestTags: ['software engineering', 'cloud computing', 'web development'],
    keywordSkills: ['node', 'python', 'java', 'go', 'sql', 'postgresql', 'mongodb', 'docker', 'git'],
    description: 'Engineers the core APIs, distributed services, authentication boundaries, and high-throughput databases powering modern software.',
    difficulty: 'Moderate',
    outlook: 'Essential core engineering track with deep system growth',
    requiredSkills: ['Node.js / Python / Go', 'REST & API Contracts', 'SQL & NoSQL Databases', 'Auth & Security (JWT/OAuth)', 'Caching & Queues (Redis)', 'Docker & Testing'],
    typicalResponsibilities: [
      'Design scalable APIs, background job workers, and microservice boundaries',
      'Optimize slow database queries, indices, and transaction integrity',
      'Implement authentication, rate limiting, and defense against OWASP flaws',
      'Monitor server latency, structured logging, and error recovery'
    ],
    recommendedNextStep: 'Build a rate-limited REST API with PostgreSQL/Redis caching and OpenAPI documentation.'
  },
  {
    title: 'AI/ML Engineer',
    interestTags: ['ai/ml', 'data science', 'software engineering'],
    keywordSkills: ['python', 'pytorch', 'tensorflow', 'numpy', 'pandas', 'scikit', 'llm', 'math'],
    description: 'Develops, fine-tunes, and deploys machine learning models and LLM applications into reliable production systems.',
    difficulty: 'Challenging',
    outlook: 'Fastest growing specialization across modern tech',
    requiredSkills: ['Python & Vectorized NumPy', 'Linear Algebra & Probability', 'PyTorch / Deep Learning', 'Scikit-Learn & Classical ML', 'LLMs, RAG & Prompt Systems', 'FastAPI & Model Serving'],
    typicalResponsibilities: [
      'Clean datasets, engineer features, and benchmark classical and neural models',
      'Build Retrieval-Augmented Generation (RAG) and structured LLM evaluation pipelines',
      'Optimize inference latency, batching, and memory footprints for deployment',
      'Monitor model drift, hallucination rates, and offline/online evaluation metrics'
    ],
    recommendedNextStep: 'Build and evaluate a domain-specific RAG pipeline with chunking benchmarks and FastAPI serving.'
  },
  {
    title: 'Data Scientist',
    interestTags: ['data science', 'ai/ml'],
    keywordSkills: ['python', 'sql', 'pandas', 'numpy', 'statistics', 'r', 'scikit', 'tableau'],
    description: 'Extracts predictive insights and runs statistical experiments to guide critical product and business strategy.',
    difficulty: 'Moderate',
    outlook: 'High impact in fintech, SaaS analytics, and marketplace teams',
    requiredSkills: ['Python (Pandas, NumPy)', 'Advanced SQL & Window Functions', 'Probability & A/B Testing', 'Scikit-Learn Modeling', 'Feature Engineering', 'Executive Data Storytelling'],
    typicalResponsibilities: [
      'Design and analyze A/B experiments with rigorous statistical significance',
      'Train churn, forecasting, and ranking models on large behavioral datasets',
      'Partner with product managers to define north-star metrics and funnels',
      'Present clear visual insights and trade-off recommendations'
    ],
    recommendedNextStep: 'Analyze a real multi-table dataset with SQL + Python and publish an experiment case study.'
  },
  {
    title: 'Data Analyst',
    interestTags: ['data science', 'ui/ux'],
    keywordSkills: ['sql', 'excel', 'python', 'tableau', 'powerbi', 'pandas'],
    description: 'Transforms messy operational data into clear executive dashboards, KPI diagnostics, and actionable growth reports.',
    difficulty: 'Beginner-Friendly',
    outlook: 'Accessible entry ramp with immediate cross-industry demand',
    requiredSkills: ['SQL Querying & Joins', 'Spreadsheets & Modeling', 'BI Dashboards (Tableau/PowerBI)', 'Python / Pandas Cleaning', 'Descriptive Statistics', 'Business KPI Framing'],
    typicalResponsibilities: [
      'Write clean SQL queries to aggregate revenue, retention, and cohort metrics',
      'Build self-serve executive dashboards with drill-down filtering',
      'Audit data quality anomalies and document metric definitions',
      'Identify conversion bottlenecks and summarize weekly findings'
    ],
    recommendedNextStep: 'Create a KPI dashboard on a public SaaS or e-commerce dataset using SQL + Tableau/PowerBI.'
  },
  {
    title: 'Cybersecurity Engineer',
    interestTags: ['cybersecurity', 'cloud computing', 'software engineering'],
    keywordSkills: ['linux', 'python', 'networking', 'bash', 'git', 'aws', 'security'],
    description: 'Protects applications, cloud networks, and user data through threat modeling, vulnerability audits, and defensive engineering.',
    difficulty: 'Moderate',
    outlook: 'Resilient global shortage of security-capable engineers',
    requiredSkills: ['Networking & TCP/IP', 'Linux Administration & Bash', 'OWASP Top 10 & AppSec', 'IAM & Cloud Security', 'SIEM & Threat Detection', 'Python Security Scripting'],
    typicalResponsibilities: [
      'Conduct threat modeling and security code reviews prior to product launches',
      'Audit web APIs and cloud IAM policies for privilege escalation paths',
      'Investigate suspicious telemetry alerts and automate incident triage scripts',
      'Harden CI/CD pipelines with secret scanning and dependency checks'
    ],
    recommendedNextStep: 'Complete OWASP Juice Shop challenges and document remediation patches for 5 vulnerabilities.'
  },
  {
    title: 'Cloud/DevOps Engineer',
    interestTags: ['cloud computing', 'cybersecurity', 'software engineering'],
    keywordSkills: ['linux', 'docker', 'aws', 'git', 'bash', 'python', 'kubernetes', 'terraform'],
    description: 'Builds automated deployment pipelines, containerized infrastructure, and resilient observability systems at scale.',
    difficulty: 'Moderate',
    outlook: 'High compensation and essential to every engineering org',
    requiredSkills: ['Linux & Shell Scripting', 'Docker & Containerization', 'CI/CD (GitHub Actions)', 'AWS / GCP Core Services', 'Terraform (IaC)', 'Kubernetes & Observability'],
    typicalResponsibilities: [
      'Containerize multi-service applications and orchestrate automated rollouts',
      'Provision repeatable cloud VPCs, databases, and IAM roles via Terraform',
      'Set up Prometheus/Grafana alerts and reduce mean-time-to-recovery',
      'Optimize cloud spend and enforce zero-downtime deployment patterns'
    ],
    recommendedNextStep: 'Containerize a multi-tier app with Docker Compose and wire automated CI/CD checks.'
  },
  {
    title: 'Software Engineer',
    interestTags: ['software engineering', 'web development', 'mobile development', 'ai/ml'],
    keywordSkills: ['java', 'c++', 'python', 'javascript', 'git', 'sql', 'dsa'],
    description: 'Applies computer science fundamentals, clean architecture, and testing discipline to build reliable general-purpose software systems.',
    difficulty: 'Moderate',
    outlook: 'Broadest career foundation across top tech companies',
    requiredSkills: ['Data Structures & Algorithms', 'Core Language (Java/Python/TS)', 'Object-Oriented & Clean Design', 'Automated Unit/Integration Testing', 'SQL & System Architecture', 'Git Collaborative Workflows'],
    typicalResponsibilities: [
      'Solve algorithmic and concurrency challenges in core product services',
      'Write clean, maintainable, peer-reviewed code with comprehensive tests',
      'Debug production bottlenecks and refactor legacy bottlenecks',
      'Design modular APIs and participate in technical architecture reviews'
    ],
    recommendedNextStep: 'Build a tested modular system (e.g., task scheduler or URL shortener) with clean OOP & DSA.'
  },
  {
    title: 'UI/UX Designer',
    interestTags: ['ui/ux', 'web development', 'mobile development'],
    keywordSkills: ['figma', 'html', 'css', 'design', 'react'],
    description: 'Shapes intuitive user journeys, visual systems, and interactive prototypes grounded in real user research and usability testing.',
    difficulty: 'Beginner-Friendly',
    outlook: 'High leverage in product-led startups and consumer apps',
    requiredSkills: ['Figma & Component Variants', 'User Research & Journey Mapping', 'Information Architecture', 'Design Systems & Typography', 'Interactive Prototyping', 'Accessibility & Handoff'],
    typicalResponsibilities: [
      'Interview users to uncover workflow friction and synthesize problem briefs',
      'Design wireframes, responsive layouts, and reusable Figma token systems',
      'Run moderated usability tests and iterate prototypes before engineering build',
      'Partner closely with frontend engineers on responsive edge states'
    ],
    recommendedNextStep: 'Publish a 3-screen case study redesigning a complex student workflow with Figma components.'
  }
];

const SKILL_MATRICES = {
  'Full Stack Developer': [
    { name: 'JavaScript / TypeScript', targetLevel: 'Advanced', priority: 'High', why: 'Powers both browser interactivity and Node.js server logic.', rec: 'Master async/await, closures, array pipelines, and strict TypeScript types.' },
    { name: 'React.js', targetLevel: 'Intermediate', priority: 'High', why: 'Industry standard for stateful component interfaces.', rec: 'Build custom hooks, clean component composition, and predictable state updates.' },
    { name: 'Node.js & Express', targetLevel: 'Intermediate', priority: 'High', why: 'Enables rapid REST API creation, auth middleware, and validation.', rec: 'Implement JWT auth, structured validation, and layered route controllers.' },
    { name: 'Databases (SQL / MongoDB)', targetLevel: 'Intermediate', priority: 'High', why: 'Every real app persists relational or document data reliably.', rec: 'Practice schema modeling, foreign keys/references, and index optimization.' },
    { name: 'Git & Collaborative Workflows', targetLevel: 'Intermediate', priority: 'Medium', why: 'Essential for team PR reviews and zero-conflict shipping.', rec: 'Practice feature branching, rebasing, and descriptive commit histories.' },
    { name: 'Docker & Cloud Deployment', targetLevel: 'Beginner', priority: 'Low', why: 'Bridges local code to repeatable production environments.', rec: 'Write a multi-stage Dockerfile and deploy frontend/backend separately.' }
  ],
  'Frontend Developer': [
    { name: 'HTML5 & Accessibility (a11y)', targetLevel: 'Advanced', priority: 'High', why: 'Semantic HTML ensures keyboard usability and screen-reader compliance.', rec: 'Audit landmarks, ARIA roles, and focus management on forms & modals.' },
    { name: 'Modern CSS & Tailwind', targetLevel: 'Advanced', priority: 'High', why: 'Controls spacing rhythm, responsive grids, and editorial polish.', rec: 'Master Flexbox, CSS Grid subgrids, responsive breakpoints, and design tokens.' },
    { name: 'JavaScript / TypeScript', targetLevel: 'Advanced', priority: 'Critical', why: 'Eliminates runtime UI crashes and powers client state logic.', rec: 'Practice TypeScript generics, DOM event delegation, and async cancellation.' },
    { name: 'React & State Architecture', targetLevel: 'Advanced', priority: 'Critical', why: 'Core skill evaluated in almost all frontend technical interviews.', rec: 'Master memoization boundaries, custom hooks, and URL/server state sync.' },
    { name: 'Web Performance & Core Web Vitals', targetLevel: 'Intermediate', priority: 'Medium', why: 'Directly impacts conversion, SEO, and perceived app speed.', rec: 'Profile bundle chunks, lazy loading, and layout shifts with DevTools.' },
    { name: 'Frontend Testing (Vitest/Playwright)', targetLevel: 'Beginner', priority: 'Low', why: 'Prevents regressions in critical checkout or onboarding flows.', rec: 'Write integration tests for form validation and navigation states.' }
  ],
  'Backend Developer': [
    { name: 'Server Runtime (Node / Python / Go)', targetLevel: 'Advanced', priority: 'Critical', why: 'Forms the execution backbone of business logic and concurrency.', rec: 'Master event loops/async workers, streams, and structured error handling.' },
    { name: 'API Design (REST / GraphQL)', targetLevel: 'Advanced', priority: 'Critical', why: 'Clean contracts prevent breaking frontend and mobile consumers.', rec: 'Design idempotent endpoints, pagination, rate limiting, and status codes.' },
    { name: 'Relational & NoSQL Databases', targetLevel: 'Advanced', priority: 'Critical', why: 'Query bottlenecks are the #1 cause of backend latency.', rec: 'Learn ACID transactions, composite indices, and N+1 query elimination.' },
    { name: 'Authentication & App Security', targetLevel: 'Intermediate', priority: 'High', why: 'Protects user accounts from token theft, injection, and CSRF.', rec: 'Implement bcrypt hashing, short-lived JWTs, RBAC, and input sanitization.' },
    { name: 'Caching & Queues (Redis)', targetLevel: 'Intermediate', priority: 'Medium', why: 'Offloads heavy reads and async email/AI jobs cleanly.', rec: 'Implement TTL caching and background worker retry queues.' },
    { name: 'Docker & CI/CD Pipelines', targetLevel: 'Intermediate', priority: 'Medium', why: 'Standardizes deployments across staging and production.', rec: 'Containerize API + DB with Docker Compose and automate API tests.' }
  ],
  'AI/ML Engineer': [
    { name: 'Python Programming', targetLevel: 'Advanced', priority: 'Critical', why: 'Universal language across ML training, data tooling, and LLM agents.', rec: 'Master typing, generators, async I/O, and clean modular packages.' },
    { name: 'Linear Algebra & Probability', targetLevel: 'Intermediate', priority: 'High', why: 'Required to understand embeddings, gradients, and loss functions.', rec: 'Review matrix operations, cosine similarity, Bayes theorem, and optimization.' },
    { name: 'PyTorch / Deep Learning', targetLevel: 'Intermediate', priority: 'Critical', why: 'Primary framework for training and fine-tuning modern neural architectures.', rec: 'Implement custom Datasets, training loops, and attention blocks from scratch.' },
    { name: 'Scikit-Learn & Classical ML', targetLevel: 'Intermediate', priority: 'High', why: 'Tabular models often outperform deep nets on structured business data.', rec: 'Practice cross-validation, feature scaling, XGBoost, and precision-recall curves.' },
    { name: 'LLMs, RAG & Vector Databases', targetLevel: 'Intermediate', priority: 'High', why: 'Core skillset powering modern enterprise AI products.', rec: 'Build chunking, hybrid search, and grounded evaluation harnesses.' },
    { name: 'Model Serving (FastAPI & Docker)', targetLevel: 'Intermediate', priority: 'Medium', why: 'Turns notebooks into production APIs other engineers can call.', rec: 'Wrap inference endpoints in FastAPI with Pydantic schemas and streaming.' }
  ],
  'Data Scientist': [
    { name: 'Python (Pandas & NumPy)', targetLevel: 'Advanced', priority: 'Critical', why: 'Core toolkit for cleaning and transforming analytical datasets.', rec: 'Master vectorized aggregations, joins, time-series resampling, and missing-data handling.' },
    { name: 'SQL & Analytical Queries', targetLevel: 'Advanced', priority: 'Critical', why: 'Over 70% of data science work begins by extracting data from warehouses.', rec: 'Practice CTEs, window functions (RANK, LAG), and cohort retention queries.' },
    { name: 'Statistics & A/B Experimentation', targetLevel: 'Intermediate', priority: 'High', why: 'Prevents shipping misleading product decisions from noisy metrics.', rec: 'Study hypothesis testing, p-values, confidence intervals, and power analysis.' },
    { name: 'Predictive ML (Scikit-Learn)', targetLevel: 'Intermediate', priority: 'High', why: 'Enables churn forecasting, LTV prediction, and anomaly detection.', rec: 'Build classification/regression pipelines avoiding data leakage.' },
    { name: 'Data Visualization & Storytelling', targetLevel: 'Intermediate', priority: 'Medium', why: 'Models only create value when stakeholders trust and act on insights.', rec: 'Build clear visual reports explaining model trade-offs in business terms.' }
  ],
  'Data Analyst': [
    { name: 'SQL & Relational Querying', targetLevel: 'Advanced', priority: 'Critical', why: 'Primary daily skill required in 95% of data analyst interviews.', rec: 'Master JOINs, GROUP BY aggregations, CASE statements, and window functions.' },
    { name: 'Spreadsheets & Financial Modeling', targetLevel: 'Intermediate', priority: 'High', why: 'Fastest way stakeholders explore ad-hoc business scenarios.', rec: 'Practice pivot tables, XLOOKUP, cohort tables, and scenario sensitivity.' },
    { name: 'BI Dashboards (Tableau / PowerBI)', targetLevel: 'Intermediate', priority: 'High', why: 'Turns static tables into interactive decision dashboards.', rec: 'Design clean KPI cards, filterable trend charts, and drill-down views.' },
    { name: 'Python / Pandas Automation', targetLevel: 'Intermediate', priority: 'Medium', why: 'Automates repetitive CSV cleaning that breaks spreadsheets.', rec: 'Write repeatable cleaning scripts for messy multi-source exports.' },
    { name: 'Metric Design & Communication', targetLevel: 'Intermediate', priority: 'Medium', why: 'Translates raw numbers into clear product recommendations.', rec: 'Practice writing 1-page executive summaries starting with the insight first.' }
  ],
  'Cybersecurity Engineer': [
    { name: 'Networking & Protocols (TCP/IP, DNS, HTTP)', targetLevel: 'Advanced', priority: 'Critical', why: 'You cannot defend traffic or diagnose intrusions without packet-level mastery.', rec: 'Trace TLS handshakes, DNS resolution, and firewall rules with Wireshark/tcpdump.' },
    { name: 'Linux & Bash Scripting', targetLevel: 'Intermediate', priority: 'High', why: 'Servers and security tooling run overwhelmingly on Linux environments.', rec: 'Master file permissions, systemd logs, grep/awk triage, and SSH hardening.' },
    { name: 'Web AppSec & OWASP Top 10', targetLevel: 'Intermediate', priority: 'Critical', why: 'Web apps and APIs are the primary attack surface for modern breaches.', rec: 'Understand and patch SQLi, XSS, SSRF, broken access control, and JWT flaws.' },
    { name: 'Cloud & IAM Security', targetLevel: 'Intermediate', priority: 'High', why: 'Misconfigured cloud permissions cause most modern data leaks.', rec: 'Apply least-privilege IAM policies, VPC segmentation, and secret management.' },
    { name: 'Python Security Automation', targetLevel: 'Intermediate', priority: 'Medium', why: 'Scales log parsing, vulnerability scanning, and alert enrichment.', rec: 'Build automated header/TLS checkers and log anomaly parsers.' }
  ],
  'Cloud/DevOps Engineer': [
    { name: 'Linux & Shell Scripting', targetLevel: 'Advanced', priority: 'Critical', why: 'Foundation for debugging containers, permissions, and cloud VMs.', rec: 'Master process inspection, networking tools (ss/curl/dig), and Bash automation.' },
    { name: 'Docker & Container Architecture', targetLevel: 'Advanced', priority: 'Critical', why: 'Guarantees identical runtime execution from laptop to production.', rec: 'Build multi-stage minimal images, Compose stacks, and healthchecks.' },
    { name: 'CI/CD (GitHub Actions)', targetLevel: 'Intermediate', priority: 'High', why: 'Automates testing, security scans, and reliable releases.', rec: 'Create automated test-build-deploy workflows with artifact caching.' },
    { name: 'Cloud Platforms (AWS / GCP)', targetLevel: 'Intermediate', priority: 'High', why: 'Core infrastructure hosting compute, storage, and managed databases.', rec: 'Configure VPC subnets, S3/storage buckets, IAM roles, and managed services.' },
    { name: 'Terraform (Infrastructure as Code)', targetLevel: 'Intermediate', priority: 'Medium', why: 'Eliminates fragile manual console clicks through versioned configs.', rec: 'Provision repeatable cloud environments using Terraform modules and remote state.' },
    { name: 'Kubernetes & Observability', targetLevel: 'Beginner', priority: 'Medium', why: 'Powers large-scale container orchestration and uptime alerting.', rec: 'Deploy pods/services locally and wire Prometheus/Grafana metrics.' }
  ],
  'Software Engineer': [
    { name: 'Data Structures & Algorithms', targetLevel: 'Advanced', priority: 'Critical', why: 'Evaluated directly in coding rounds and critical for performant code.', rec: 'Master hash maps, trees, graphs, dynamic programming, and Big-O trade-offs.' },
    { name: 'Core Programming (Java / Python / TS / C++)', targetLevel: 'Advanced', priority: 'Critical', why: 'Fluency in one core language enables rapid problem solving.', rec: 'Write clean modular OOP/functional code with strong typing and concurrency awareness.' },
    { name: 'SQL & System Design Basics', targetLevel: 'Intermediate', priority: 'High', why: 'Connects individual algorithms to real multi-user distributed applications.', rec: 'Study caching, database indexing, load balancing, and API pagination.' },
    { name: 'Automated Testing & Debugging', targetLevel: 'Intermediate', priority: 'High', why: 'Separates production engineers from hobbyist coders.', rec: 'Practice unit tests, mocking external services, and debugger stepping.' },
    { name: 'Git & Code Review Hygiene', targetLevel: 'Intermediate', priority: 'Medium', why: 'Daily reality of collaborating inside professional engineering teams.', rec: 'Practice small focused PRs, clear descriptions, and constructive code reviews.' }
  ],
  'UI/UX Designer': [
    { name: 'Figma & Design Systems', targetLevel: 'Advanced', priority: 'Critical', why: 'Primary industry tool for scalable components, tokens, and prototypes.', rec: 'Master Auto Layout, component variants, color/type variables, and responsive frames.' },
    { name: 'User Research & Synthesis', targetLevel: 'Intermediate', priority: 'High', why: 'Grounds design decisions in real user pain rather than personal guesswork.', rec: 'Conduct structured 5-user interviews and build affinity maps.' },
    { name: 'Information Architecture & Flows', targetLevel: 'Intermediate', priority: 'High', why: 'Clean navigation solves user confusion before visual polish begins.', rec: 'Diagram multi-state user flows including empty, loading, and error states.' },
    { name: 'Visual Hierarchy & Typography', targetLevel: 'Intermediate', priority: 'High', why: 'Directs user attention effortlessly without visual clutter.', rec: 'Practice modular type scales, whitespace rhythm, and WCAG AA contrast.' },
    { name: 'HTML/CSS Awareness & Handoff', targetLevel: 'Beginner', priority: 'Medium', why: 'Enables seamless collaboration with frontend engineers.', rec: 'Build a simple responsive layout in HTML/CSS to understand box-model constraints.' }
  ]
};

// ============================================================================
// 1. CAREER RECOMMENDATIONS
// ============================================================================

export async function getCareerRecommendations(profile) {
  const {
    education,
    degree,
    branch,
    semester,
    interests = [],
    skills = [],
    targetTimeline = '3 months',
    targetCareer = ''
  } = profile;

  const prompt = `
Analyze this student profile and recommend 4 suitable technology careers:
- Education: ${education || 'Undergraduate'}, Degree: ${degree || 'B.Tech'}, Branch: ${branch || 'Computer Science'}, Semester: ${semester || 'Year 3'}
- Interests: ${interests.join(', ') || 'Software Engineering'}
- Skills: ${skills.map((s) => `${s.name} (${s.level})`).join(', ') || 'Beginner fundamentals'}
- Timeline: ${targetTimeline}
- Stated Goal: ${targetCareer || "Uncertain / Exploring"}

Return a JSON array of 4 objects with exact keys:
- title (string)
- matchPercentage (number 65-96)
- description (1-2 sentence overview of the career)
- matchReason (2-3 sentences referencing their exact degree/skills/interests)
- requiredSkills (array of 5 strings)
- typicalResponsibilities (array of 4 strings describing day-to-day work)
- difficulty ("Beginner-Friendly" | "Moderate" | "Challenging")
- outlook (short market outlook string)
- recommendedNextStep (1 concrete immediate action)
- matchCriteria (object with { interestScore: number, skillOverlapScore: number, academicSynergy: number })
`;

  const liveResult = await callGemini(
    prompt,
    'You are PATHORA AI Career Navigator. Return strict valid JSON array only.'
  );
  if (liveResult && Array.isArray(liveResult) && liveResult.length >= 3) {
    return {
      recommendations: liveResult,
      isDemoMode: false,
      model: 'Gemini 2.0 Flash'
    };
  }

  // Intelligent Personalized Scoring Engine across all 10 tracks
  const lowerInterests = interests.map((i) => i.toLowerCase());
  const lowerSkills = skills.map((s) => (s.name || '').toLowerCase());
  const lowerBranch = (branch || '').toLowerCase();

  const scored = CAREER_CATALOG.map((career) => {
    const interestHits = career.interestTags.filter((tag) =>
      lowerInterests.some((ui) => ui.includes(tag) || tag.includes(ui))
    ).length;
    const interestScore = Math.min(100, Math.round(52 + (interestHits / Math.max(1, career.interestTags.length)) * 45));

    const skillHits = career.keywordSkills.filter((kw) =>
      lowerSkills.some((us) => us.includes(kw) || kw.includes(us))
    ).length;
    const skillOverlapScore = lowerSkills.length === 0 ? 55 : Math.min(96, Math.round(48 + skillHits * 13));

    const academicSynergy =
      lowerBranch.includes('cs') ||
      lowerBranch.includes('computer') ||
      lowerBranch.includes('software') ||
      lowerBranch.includes('it')
        ? 88
        : lowerBranch.includes('data') || lowerBranch.includes('math')
        ? career.title.includes('Data') || career.title.includes('AI') ? 92 : 76
        : 74;

    const goalBoost = targetCareer && career.title.toLowerCase() === targetCareer.toLowerCase() ? 4 : 0;
    const matchPercentage = Math.min(
      96,
      Math.max(66, Math.round(interestScore * 0.45 + skillOverlapScore * 0.35 + academicSynergy * 0.2 + goalBoost))
    );

    const matchedSkillLabels = skills
      .filter((s) => career.keywordSkills.some((kw) => s.name.toLowerCase().includes(kw) || kw.includes(s.name.toLowerCase())))
      .map((s) => s.name);

    const reasonParts = [];
    if (interestHits > 0) {
      reasonParts.push(`Aligns directly with your stated interest in ${interests.slice(0, 2).join(' and ')}.`);
    } else {
      reasonParts.push(`Complements your academic foundation in ${branch || 'technology'}.`);
    }
    if (matchedSkillLabels.length > 0) {
      reasonParts.push(`Gives you a head start because you already bring ${matchedSkillLabels.slice(0, 3).join(', ')}.`);
    } else {
      reasonParts.push(`Offers a clear structured ramp starting from your current ${skills[0]?.name || 'foundational'} background.`);
    }

    return {
      title: career.title,
      matchPercentage,
      description: career.description,
      matchReason: reasonParts.join(' '),
      requiredSkills: career.requiredSkills,
      typicalResponsibilities: career.typicalResponsibilities,
      difficulty: career.difficulty,
      outlook: career.outlook,
      recommendedNextStep: career.recommendedNextStep,
      matchCriteria: {
        interestScore,
        skillOverlapScore,
        academicSynergy
      }
    };
  });

  const top4 = scored.sort((a, b) => b.matchPercentage - a.matchPercentage).slice(0, 4);

  return {
    recommendations: top4,
    isDemoMode: true,
    notice: 'Demo Mode: Scored transparently using your interests, skill overlap, and academic profile.'
  };
}

// ============================================================================
// 2. SKILL GAP ANALYSIS (All 10 Careers)
// ============================================================================

export async function getSkillGapAnalysis(targetCareer, userSkills = []) {
  const effectiveCareer =
    targetCareer && targetCareer !== "I'm not sure yet" ? targetCareer : 'Full Stack Developer';

  const prompt = `
Analyze the skill gap for a student targeting: "${effectiveCareer}".
Current skills: ${JSON.stringify(userSkills)}.

Return a strict JSON object with:
- targetCareer (string)
- readinessScore (number 0-100)
- strongSkills: [{ name, currentLevel, targetLevel, currentScore, targetScore, status: "Strong", insight, whyItMatters }]
- developingSkills: [{ name, currentLevel, targetLevel, currentScore, targetScore, status: "Developing", gap, priority, whyItMatters, recommendation }]
- missingSkills: [{ name, currentLevel: "None", targetLevel, currentScore: 0, targetScore, status: "Missing", priority, whyItMatters, recommendation }]
- summary (string)
`;

  const liveResult = await callGemini(prompt, 'You are PATHORA AI Skill Gap Analyst. Return strict JSON only.');
  if (liveResult && liveResult.readinessScore !== undefined) {
    return { ...liveResult, isDemoMode: false };
  }

  const matrix = SKILL_MATRICES[effectiveCareer] || SKILL_MATRICES['Full Stack Developer'];

  const userSkillMap = {};
  (userSkills || []).forEach((s) => {
    if (s?.name) userSkillMap[s.name.toLowerCase().trim()] = s.level || 'Beginner';
  });

  const levelValues = { None: 0, Beginner: 1, Intermediate: 2, Advanced: 3 };
  const levelPercents = { None: 0, Beginner: 38, Intermediate: 70, Advanced: 100 };

  const strongSkills = [];
  const developingSkills = [];
  const missingSkills = [];

  let totalTargetScore = 0;
  let userEarnedScore = 0;

  matrix.forEach((item) => {
    const targetVal = levelValues[item.targetLevel] || 2;
    const targetScore = levelPercents[item.targetLevel] || 70;
    totalTargetScore += targetVal;

    const itemLower = item.name.toLowerCase();
    const matchedKey = Object.keys(userSkillMap).find((k) => {
      const tokens = itemLower.split(/[\s/,()]+/).filter((t) => t.length >= 2);
      return (
        itemLower.includes(k) ||
        k.includes(itemLower) ||
        tokens.some((tok) => k.includes(tok) || tok.includes(k))
      );
    });

    if (matchedKey) {
      const currentLevel = userSkillMap[matchedKey];
      const currentVal = levelValues[currentLevel] || 1;
      const currentScore = levelPercents[currentLevel] || 38;
      userEarnedScore += Math.min(currentVal, targetVal);

      if (currentVal >= targetVal) {
        strongSkills.push({
          name: item.name,
          currentLevel,
          targetLevel: item.targetLevel,
          currentScore,
          targetScore,
          status: 'Strong',
          whyItMatters: item.why,
          insight: `Your ${currentLevel} proficiency meets target expectations for ${effectiveCareer}.`
        });
      } else {
        developingSkills.push({
          name: item.name,
          currentLevel,
          targetLevel: item.targetLevel,
          currentScore,
          targetScore,
          status: 'Developing',
          gap: `${targetVal - currentVal} tier step`,
          priority: item.priority,
          whyItMatters: item.why,
          recommendation: item.rec
        });
      }
    } else {
      missingSkills.push({
        name: item.name,
        currentLevel: 'None',
        targetLevel: item.targetLevel,
        currentScore: 0,
        targetScore,
        status: 'Missing',
        priority: item.priority,
        whyItMatters: item.why,
        recommendation: item.rec
      });
    }
  });

  const readinessScore =
    userSkills.length === 0
      ? 10
      : Math.max(15, Math.min(96, Math.round((userEarnedScore / (totalTargetScore || 1)) * 100)));

  return {
    targetCareer: effectiveCareer,
    readinessScore,
    strongSkills,
    developingSkills,
    missingSkills,
    summary: `You meet ${readinessScore}% of core competency benchmarks for ${effectiveCareer} (${strongSkills.length} strong, ${developingSkills.length} developing, ${missingSkills.length} missing). Prioritizing high-impact missing areas first will create the fastest jump in readiness.`,
    isDemoMode: true,
    notice: 'Demo Mode: Evaluated against Pathora Industry Competency Matrix.'
  };
}

// ============================================================================
// 3. PERSONALIZED ROADMAP GENERATOR (Career-Specific Across All 10 Tracks)
// ============================================================================

export async function generatePersonalizedRoadmap({
  targetCareer = 'Full Stack Developer',
  skills = [],
  weeklyHours = 10,
  desiredTimeline = '3 months',
  experienceLevel = 'Beginner'
}) {
  const effectiveCareer =
    targetCareer && targetCareer !== "I'm not sure yet" ? targetCareer : 'Full Stack Developer';

  const prompt = `
Create a structured, week-by-week learning roadmap for a student targeting: "${effectiveCareer}".
- Current skills: ${skills.map((s) => `${s.name} (${s.level})`).join(', ') || 'Beginner'}
- Weekly availability: ${weeklyHours} hours/week
- Timeline: ${desiredTimeline}
- Experience level: ${experienceLevel}

Return strict JSON:
{
  "title": string,
  "totalWeeks": number,
  "estimatedHoursTotal": number,
  "phases": [
    {
      "phaseNumber": number,
      "title": string,
      "duration": string,
      "description": string,
      "weeks": [
        {
          "weekNumber": number,
          "topic": string,
          "objectives": string,
          "durationHours": number,
          "tasks": [
            { "id": string, "title": string, "description": string, "completed": false, "estimatedMinutes": number, "resource": string }
          ],
          "milestone": string,
          "practicalExercise": string,
          "projectAssignment": string
        }
      ]
    }
  ]
}
`;

  const liveResult = await callGemini(prompt, 'You are PATHORA AI Curriculum Architect. Return strict JSON only.');
  if (liveResult && Array.isArray(liveResult.phases) && liveResult.phases.length > 0) {
    return { ...liveResult, isDemoMode: false };
  }

  const matrix = SKILL_MATRICES[effectiveCareer] || SKILL_MATRICES['Full Stack Developer'];
  const weeksTotal = desiredTimeline.includes('6') ? 24 : desiredTimeline.includes('1') ? 4 : 12;

  const userSkillMap = {};
  (skills || []).forEach((s) => {
    if (s?.name) userSkillMap[s.name.toLowerCase()] = s.level || 'Beginner';
  });

  const isKnownIntermediateOrAdv = (skillTitle) => {
    const lower = skillTitle.toLowerCase();
    return Object.entries(userSkillMap).some(
      ([k, lvl]) => (lower.includes(k) || k.includes(lower)) && (lvl === 'Intermediate' || lvl === 'Advanced')
    );
  };

  // Build 4 career-tailored phases directly from the career's real competency matrix!
  const s1 = matrix[0] || { name: 'Core Foundations', rec: 'Master language fundamentals.', why: 'Core execution base.' };
  const s2 = matrix[1] || { name: 'Primary Framework', rec: 'Build structured modules.', why: 'Core production skill.' };
  const s3 = matrix[2] || { name: 'Systems & Data Layer', rec: 'Connect persistent stores.', why: 'Real-world persistence.' };
  const s4 = matrix[3] || { name: 'Security & Architecture', rec: 'Harden workflows.', why: 'Production quality.' };
  const s5 = matrix[4] || { name: 'Tooling & Deployment', rec: 'Automate delivery.', why: 'Operational readiness.' };

  const phase1Accelerated = isKnownIntermediateOrAdv(s1.name);

  const phases = [
    {
      phaseNumber: 1,
      title: `Phase 1: ${s1.name} & Foundations`,
      duration: 'Weeks 1–3',
      description: phase1Accelerated
        ? `Accelerated track: You already have solid footing here, so tasks focus on depth and edge cases rather than basic syntax.`
        : `Establish rock-solid fundamentals in ${s1.name} and clean engineering workflows.`,
      weeks: [
        {
          weekNumber: 1,
          topic: `${s1.name} Mastery`,
          objectives: s1.why,
          durationHours: weeklyHours,
          tasks: [
            {
              id: 'w1-t1',
              title: phase1Accelerated
                ? `Advanced patterns & edge-case workshop in ${s1.name}`
                : `Core mental models & syntax foundations in ${s1.name}`,
              description: s1.rec,
              completed: false,
              estimatedMinutes: 60,
              resource: `${effectiveCareer} Official Documentation`
            },
            {
              id: 'w1-t2',
              title: `Solve 3 targeted hands-on drills in ${s1.name}`,
              description: 'Verify understanding without tutorial copy-pasting.',
              completed: false,
              estimatedMinutes: 75,
              resource: 'Pathora Applied Practice Prompts'
            },
            {
              id: 'w1-t3',
              title: 'Configure clean Git workflow & structured repository README',
              description: 'Use feature branches, atomic commits, and clear documentation.',
              completed: false,
              estimatedMinutes: 45,
              resource: 'Pro Git Branching Reference'
            }
          ],
          milestone: `Verified foundation repository with clean ${s1.name} exercises`,
          practicalExercise: `Build a standalone mini-module demonstrating ${s1.name} principles.`,
          projectAssignment: 'Starter Foundation Module'
        },
        {
          weekNumber: 2,
          topic: `${s2.name} Core Craft`,
          objectives: s2.why,
          durationHours: weeklyHours,
          tasks: [
            {
              id: 'w2-t1',
              title: `Core building blocks & workflow architecture for ${s2.name}`,
              description: s2.rec,
              completed: false,
              estimatedMinutes: 75,
              resource: `${s2.name} Official Guide`
            },
            {
              id: 'w2-t2',
              title: `Build an interactive component/module applying ${s2.name}`,
              description: 'Handle loading, empty, and validation states cleanly.',
              completed: false,
              estimatedMinutes: 90,
              resource: 'Applied Architecture Patterns'
            },
            {
              id: 'w2-t3',
              title: 'Refactor code for modularity and document architectural choices',
              description: 'Separate business logic cleanly from presentation or transport layers.',
              completed: false,
              estimatedMinutes: 45,
              resource: 'Clean Code Checklist'
            }
          ],
          milestone: `Working ${s2.name} prototype verified against edge cases`,
          practicalExercise: `Implement a reusable ${s2.name} artifact from specification.`,
          projectAssignment: `${effectiveCareer} Core Prototype`
        }
      ]
    },
    {
      phaseNumber: 2,
      title: `Phase 2: ${s3.name} & Applied Integration`,
      duration: 'Weeks 4–6',
      description: `Bridge individual skills into integrated systems using ${s3.name} and ${s4.name}.`,
      weeks: [
        {
          weekNumber: 4,
          topic: `${s3.name} in Production Contexts`,
          objectives: s3.why,
          durationHours: weeklyHours,
          tasks: [
            {
              id: 'w4-t1',
              title: `Deep dive into ${s3.name} architecture & real-world trade-offs`,
              description: s3.rec,
              completed: false,
              estimatedMinutes: 90,
              resource: `${s3.name} Engineering Reference`
            },
            {
              id: 'w4-t2',
              title: `Connect ${s2.name} cleanly with ${s3.name}`,
              description: 'Implement error boundaries, structured validation, and realistic data flows.',
              completed: false,
              estimatedMinutes: 120,
              resource: 'Integration Architecture Playbook'
            },
            {
              id: 'w4-t3',
              title: 'Write verification tests for primary success and failure scenarios',
              description: 'Ensure changes cannot silently break critical behavior.',
              completed: false,
              estimatedMinutes: 60,
              resource: 'Testing Fundamentals Guide'
            }
          ],
          milestone: `Integrated ${s3.name} pipeline tested end-to-end`,
          practicalExercise: `Benchmark and verify performance on realistic test data.`,
          projectAssignment: 'Integrated Core Feature'
        }
      ]
    },
    {
      phaseNumber: 3,
      title: `Phase 3: ${s4.name} & ${s5.name}`,
      duration: 'Weeks 7–9',
      description: `Elevate engineering rigor with ${s4.name}, reliability practices, and deployment automation.`,
      weeks: [
        {
          weekNumber: 7,
          topic: `${s4.name} & ${s5.name}`,
          objectives: `${s4.why} Paired with ${s5.why}`,
          durationHours: weeklyHours,
          tasks: [
            {
              id: 'w7-t1',
              title: `Implement production safeguards using ${s4.name}`,
              description: s4.rec,
              completed: false,
              estimatedMinutes: 90,
              resource: `${s4.name} Security & Best Practices`
            },
            {
              id: 'w7-t2',
              title: `Streamline delivery and reproducibility with ${s5.name}`,
              description: s5.rec,
              completed: false,
              estimatedMinutes: 90,
              resource: `${s5.name} Workflow Guide`
            },
            {
              id: 'w7-t3',
              title: 'Audit edge cases, latency bottlenecks, and documentation',
              description: 'Eliminate brittle assumptions before capstone launch.',
              completed: false,
              estimatedMinutes: 60,
              resource: 'Production Readiness Review'
            }
          ],
          milestone: `Hardened, reproducible ${effectiveCareer} workflow`,
          practicalExercise: 'Perform a full self-audit and resolve top 3 failure modes.',
          projectAssignment: 'Production Hardening Sprint'
        }
      ]
    },
    {
      phaseNumber: 4,
      title: 'Phase 4: Flagship Capstone & Interview Readiness',
      duration: `Weeks 10–${weeksTotal}`,
      description: `Ship a standout ${effectiveCareer} portfolio project and prepare crisp architectural storytelling.`,
      weeks: [
        {
          weekNumber: 10,
          topic: `${effectiveCareer} Capstone & Technical Storytelling`,
          objectives: 'Demonstrate proof-of-work recruiters can verify in under 60 seconds.',
          durationHours: weeklyHours,
          tasks: [
            {
              id: 'w10-t1',
              title: `Ship Flagship ${effectiveCareer} Capstone with live demo URL`,
              description: 'Deliver an original problem-solving project rather than a tutorial clone.',
              completed: false,
              estimatedMinutes: 120,
              resource: 'Pathora Capstone Rubric'
            },
            {
              id: 'w10-t2',
              title: 'Author architecture README detailing trade-offs and benchmarks',
              description: 'Explain why you picked each tool and how bottlenecks were measured.',
              completed: false,
              estimatedMinutes: 60,
              resource: 'Engineering Case Study Guide'
            },
            {
              id: 'w10-t3',
              title: `Complete 3 mock ${effectiveCareer} technical & behavioral interviews`,
              description: 'Practice walking through your capstone decisions cleanly under time pressure.',
              completed: false,
              estimatedMinutes: 90,
              resource: 'Pathora AI Career Mentor Interview Prep'
            }
          ],
          milestone: `Live ${effectiveCareer} portfolio ready for applications`,
          practicalExercise: 'Record a 2-minute live walkthrough of your capstone architecture.',
          projectAssignment: `Flagship ${effectiveCareer} Capstone`
        }
      ]
    }
  ];

  return {
    title: `${effectiveCareer} Roadmap`,
    totalWeeks: weeksTotal,
    estimatedHoursTotal: weeksTotal * weeklyHours,
    phases,
    isDemoMode: true,
    notice: `Demo Mode: Tailored specifically for ${effectiveCareer} at ${weeklyHours}h/week (${desiredTimeline}).`
  };
}

// ============================================================================
// 4. PROJECT RECOMMENDATIONS (Career-Specific Across All 10 Tracks)
// ============================================================================

const PROJECT_LIBRARY = {
  'Full Stack Developer': [
    {
      id: 'fs-1',
      name: 'Campus Study Room & Resource Booking Hub',
      tier: 'Beginner',
      problemStatement: 'Students struggle to see real-time room availability and double-book shared study spaces.',
      estimatedDuration: '1–2 weeks',
      techStack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'SQLite / MongoDB'],
      skillsLearned: ['REST CRUD APIs', 'Form validation', 'Conditional UI states', 'Date filtering'],
      coreFeatures: ['Real-time room slot availability calendar', 'Booking conflict validation on backend', 'Student login & booking history', 'Instant search and capacity filters'],
      stepByStepPlan: ['1. Design booking and room schemas preventing overlapping time slots.', '2. Build REST endpoints for listing, creating, and cancelling reservations.', '3. Create a responsive React calendar view with clear empty/conflict states.', '4. Deploy backend + frontend and verify booking concurrency.'],
      possibleExtensions: ['Add automated email reminders 30 minutes before slots.', 'Include QR check-in verification.']
    },
    {
      id: 'fs-2',
      name: 'DevPulse: Service Health & Latency Monitor',
      tier: 'Intermediate',
      problemStatement: 'Small engineering teams lack lightweight uptime monitors with historical latency charts and webhook alerts.',
      estimatedDuration: '3 weeks',
      techStack: ['React', 'Node.js', 'PostgreSQL', 'JWT Auth', 'Docker'],
      skillsLearned: ['Scheduled background workers', 'JWT Auth & RBAC', 'Time-series aggregation', 'Docker Compose'],
      coreFeatures: ['Periodic endpoint health pinger with latency measurement', 'Authenticated multi-user workspace', 'P95 latency & uptime SLA visual charts', 'Slack/Discord webhook outage notifications'],
      stepByStepPlan: ['1. Architect User, Monitor, and PingResult schemas with indexed timestamps.', '2. Implement an async scheduler polling registered URLs cleanly.', '3. Build an interactive telemetry dashboard displaying uptime and spikes.', '4. Containerize API + worker + DB with Docker Compose.'],
      possibleExtensions: ['Add SSL certificate expiration warnings.', 'Expose public status page links.']
    },
    {
      id: 'fs-3',
      name: 'FlowQueue: Fault-Tolerant Job Orchestrator',
      tier: 'Advanced',
      problemStatement: 'Distributed web apps fail silently when third-party webhooks or background pipelines crash mid-flight.',
      estimatedDuration: '4–5 weeks',
      techStack: ['TypeScript', 'Node.js', 'Redis', 'PostgreSQL', 'React', 'Docker'],
      skillsLearned: ['Distributed job queues', 'Exponential backoff retries', 'Idempotency keys', 'Real-time log streaming'],
      coreFeatures: ['DAG pipeline definition and dependency execution', 'Automatic retry with exponential backoff & dead-letter queue', 'Live Server-Sent Events (SSE) execution inspector', 'API key management and rate limiting'],
      stepByStepPlan: ['1. Implement topological job ordering and queue state transitions.', '2. Build worker pool handling graceful shutdown and retry policies.', '3. Stream execution logs to an interactive React DAG dashboard.', '4. Load-test concurrency and document system trade-offs.'],
      possibleExtensions: ['Add cron schedule triggers.', 'Support webhook payload replay from dead-letter queue.']
    }
  ],
  'AI/ML Engineer': [
    {
      id: 'ai-1',
      name: 'SyllabusQA: Grounded Academic PDF Assistant',
      tier: 'Beginner',
      problemStatement: 'Students spend hours hunting through dense lecture PDFs for exam definitions and formulas without citations.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Python', 'FastAPI', 'PyPDF', 'Sentence-Transformers', 'React'],
      skillsLearned: ['Text chunking strategies', 'Cosine vector similarity', 'Prompt grounding', 'Citation extraction'],
      coreFeatures: ['Upload course PDFs with chunk size preview', 'Semantic retrieval returning page citations', 'Zero-hallucination answer verification prompt', 'Export revision flashcards'],
      stepByStepPlan: ['1. Parse PDFs with page metadata preserved per chunk.', '2. Generate embeddings and store normalized vectors.', '3. Build FastAPI retrieval + grounded synthesis endpoint.', '4. Create a split-pane UI showing answer alongside cited source page.'],
      possibleExtensions: ['Benchmark chunk sizes (256 vs 512 tokens) on retrieval recall.', 'Add quiz generation mode.']
    },
    {
      id: 'ai-2',
      name: 'CodeLens: Hybrid Semantic Codebase Explorer',
      tier: 'Intermediate',
      problemStatement: 'New contributors struggle to navigate unfamiliar repositories using naive keyword search alone.',
      estimatedDuration: '3 weeks',
      techStack: ['Python', 'PyTorch / Embeddings', 'Qdrant / Chroma', 'FastAPI', 'Docker'],
      skillsLearned: ['Hybrid BM25 + Vector search', 'AST code chunking', 'Evaluation harness design', 'Async FastAPI streaming'],
      coreFeatures: ['AST-aware function & class indexing', 'Hybrid keyword + semantic ranking', 'Retrieval precision evaluation dashboard', 'Streaming architectural explanations'],
      stepByStepPlan: ['1. Parse source files by function boundaries instead of naive line cuts.', '2. Combine BM25 lexical scores with dense embedding scores.', '3. Curate 25 test queries to measure Mean Reciprocal Rank (MRR).', '4. Containerize and ship with clear API latency metrics.'],
      possibleExtensions: ['Add dependency call-graph visualization.', 'Support incremental git diff re-indexing.']
    },
    {
      id: 'ai-3',
      name: 'GuardEval: Automated LLM Regression & Safety Suite',
      tier: 'Advanced',
      problemStatement: 'Teams ship prompt updates blindly without catching hallucination regressions, latency spikes, or cost bloat.',
      estimatedDuration: '4–5 weeks',
      techStack: ['Python', 'PyTorch', 'FastAPI', 'PostgreSQL', 'React', 'Docker'],
      skillsLearned: ['LLM-as-a-Judge calibration', 'Structured eval pipelines', 'Token cost & latency profiling', 'CI/CD quality gates'],
      coreFeatures: ['Golden dataset versioning & prompt diff runner', 'Automated faithfulness, relevance, and format scoring', 'P95 latency vs cost-per-query trade-off chart', 'GitHub PR quality-gate integration'],
      stepByStepPlan: ['1. Design golden dataset schema and reproducible eval runner.', '2. Implement deterministic + judge-model scoring metrics.', '3. Build comparative run dashboard highlighting regressions.', '4. Publish CLI action failing builds on threshold drops.'],
      possibleExtensions: ['Add adversarial prompt-injection test suites.', 'Compare multiple model providers side-by-side.']
    }
  ],
  'Frontend Developer': [
    {
      id: 'fe-1',
      name: 'CommandKit: Accessible Component & Command Palette',
      tier: 'Beginner',
      problemStatement: 'Most student web apps lack keyboard accessibility, focus trapping, and clean command navigation.',
      estimatedDuration: '1–2 weeks',
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'ARIA Patterns'],
      skillsLearned: ['Keyboard navigation', 'Focus trapping', 'Accessible dialogs', 'Fuzzy filtering'],
      coreFeatures: ['Cmd+K command palette with instant fuzzy match', 'Full arrow-key and screen-reader ARIA support', 'Zero-layout-shift toast & modal primitives', 'Interactive documentation playground'],
      stepByStepPlan: ['1. Implement keyboard event listener and accessible listbox state.', '2. Build modal focus trap and Escape restoration.', '3. Add fuzzy search highlighting across commands.', '4. Audit with Lighthouse Accessibility and axe DevTools (100 score).'],
      possibleExtensions: ['Publish as a standalone npm component package.', 'Add dark/light token switcher.']
    },
    {
      id: 'fe-2',
      name: 'CanvasPlan: Interactive Kanban & Timeline Studio',
      tier: 'Intermediate',
      problemStatement: 'Heavy project tools feel sluggish when rendering hundreds of tasks with instant filters.',
      estimatedDuration: '3 weeks',
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'IndexedDB', 'Vitest'],
      skillsLearned: ['Optimistic UI updates', 'Drag-and-drop ergonomics', 'Client persistence', 'Render profiling'],
      coreFeatures: ['Smooth drag-and-drop columns with keyboard fallback', 'Instant multi-tag & priority filtering in URL state', 'Offline persistence via IndexedDB + undo/redo stack', '60fps performance with memoized virtualization'],
      stepByStepPlan: ['1. Model normalized board state with undo/redo history.', '2. Build accessible drag-and-drop plus keyboard move shortcuts.', '3. Sync filters cleanly with URL search params.', '4. Write Vitest component integration tests.'],
      possibleExtensions: ['Add JSON/CSV board export.', 'Implement split-view sprint burndown chart.']
    },
    {
      id: 'fe-3',
      name: 'MetricGrid: Real-Time Virtualized Analytics Workspace',
      tier: 'Advanced',
      problemStatement: 'Browsers freeze when dashboards render 50,000+ live rows alongside interactive charts.',
      estimatedDuration: '4 weeks',
      techStack: ['React', 'TypeScript', 'Web Workers', 'SVG Charts', 'Playwright'],
      skillsLearned: ['Web Worker offloading', 'DOM virtualization', 'Custom SVG charting', 'E2E browser testing'],
      coreFeatures: ['Virtual table rendering 50k rows smoothly at 60fps', 'Off-thread sorting & aggregation inside Web Worker', 'Responsive SVG brush-zoom time-series charts', 'Automated Playwright visual regression tests'],
      stepByStepPlan: ['1. Generate deterministic 50k row dataset inside Web Worker.', '2. Implement window virtualization rendering only visible DOM rows.', '3. Build interactive SVG chart responding to table filters.', '4. Profile memory and frame budgets with Chrome Performance tab.'],
      possibleExtensions: ['Add custom column formula builder.', 'Support CSV streaming import.']
    }
  ],
  'Backend Developer': [
    {
      id: 'be-1',
      name: 'ShortScale: Rate-Limited URL & Analytics API',
      tier: 'Beginner',
      problemStatement: 'Basic URL shorteners ignore collision handling, abuse rate-limiting, and click analytics.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Node.js', 'Express', 'PostgreSQL / SQLite', 'REST API'],
      skillsLearned: ['Base62 encoding', 'Rate limiting middleware', 'Indexing', 'HTTP redirect semantics'],
      coreFeatures: ['Deterministic/random collision-safe short codes', 'Sliding-window IP rate limiter', 'Asynchronous click referrer & device logging', 'OpenAPI/Swagger endpoint docs'],
      stepByStepPlan: ['1. Design Links and ClickEvents tables with proper B-tree indices.', '2. Implement sliding-window rate limiter protecting write routes.', '3. Add clean validation and 301/302 redirect benchmarks.', '4. Write automated Supertest API suite.'],
      possibleExtensions: ['Add link expiration TTLs.', 'Cache hot redirects in Redis.']
    },
    {
      id: 'be-2',
      name: 'VaultAuth: Multi-Tenant RBAC & Audit Ledger Service',
      tier: 'Intermediate',
      problemStatement: 'Growing SaaS apps quickly tangle authorization checks across routes and lack tamper-evident audit logs.',
      estimatedDuration: '3 weeks',
      techStack: ['Node.js / TypeScript', 'PostgreSQL', 'Redis', 'JWT + Refresh Tokens', 'Docker'],
      skillsLearned: ['Refresh token rotation', 'RBAC policy guards', 'ACID transactions', 'Audit trails'],
      coreFeatures: ['Short-lived JWT + rotating refresh token revocation in Redis', 'Organization-scoped roles (Owner, Editor, Viewer)', 'Immutable append-only security audit log', 'Integration test suite covering privilege escalation'],
      stepByStepPlan: ['1. Model Users, Orgs, Memberships, and AuditLogs in SQL.', '2. Implement token rotation detecting reuse attacks.', '3. Enforce declarative permission middleware across all endpoints.', '4. Run integration tests verifying cross-tenant isolation.'],
      possibleExtensions: ['Add API key scoping for machine clients.', 'Support TOTP 2FA verification.']
    },
    {
      id: 'be-3',
      name: 'LedgerPay: Idempotent Double-Entry Wallet Engine',
      tier: 'Advanced',
      problemStatement: 'Concurrent payment requests cause race-condition double spends without transactional ledger design.',
      estimatedDuration: '4–5 weeks',
      techStack: ['Node.js / Go', 'PostgreSQL', 'Redis', 'Docker', 'k6 Load Testing'],
      skillsLearned: ['Serializable transactions', 'Idempotency enforcement', 'Double-entry accounting', 'Concurrency testing'],
      coreFeatures: ['Strict double-entry debit/credit immutable ledger', 'Idempotency-Key deduplication preventing duplicate transfers', 'Row-level locking preventing negative balance races', 'k6 concurrency stress benchmark report'],
      stepByStepPlan: ['1. Model Accounts, LedgerEntries, and IdempotencyRecords.', '2. Wrap transfers in serializable DB transactions with balanced entries.', '3. Stress-test 50 concurrent identical requests confirming single execution.', '4. Document consistency guarantees and throughput metrics.'],
      possibleExtensions: ['Add webhook delivery notifications.', 'Support multi-currency conversion rates.']
    }
  ],
  'Data Scientist': [
    {
      id: 'ds-1',
      name: 'SaaS Cohort Retention & Churn Diagnostic',
      tier: 'Beginner',
      problemStatement: 'Subscription businesses notice dropping revenue months too late without cohort survival analysis.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Python', 'SQL', 'Pandas', 'Matplotlib / Seaborn'],
      skillsLearned: ['SQL window functions', 'Cohort matrices', 'Exploratory analysis', 'Insight storytelling'],
      coreFeatures: ['SQL extraction pipeline producing monthly retention cohorts', 'Visual heatmap pinpointing day-7 and day-30 drop-offs', 'Segment comparison across acquisition channels', '1-page actionable executive brief'],
      stepByStepPlan: ['1. Write SQL CTEs assigning signup cohorts and active intervals.', '2. Build Python notebook verifying metric consistency.', '3. Plot clean retention curves highlighting key inflection drops.', '4. Summarize top 3 product interventions backed by data.'],
      possibleExtensions: ['Build interactive parameter calculator for LTV uplift.', 'Automate weekly SQL report refresh.']
    },
    {
      id: 'ds-2',
      name: 'FairScore: Explainable Churn Prediction Engine',
      tier: 'Intermediate',
      problemStatement: 'Black-box ML accuracy scores don’t tell customer success teams *why* an account is at risk.',
      estimatedDuration: '3 weeks',
      techStack: ['Python', 'Scikit-Learn', 'XGBoost', 'SHAP', 'FastAPI'],
      skillsLearned: ['Leakage-free pipelines', 'SHAP explainability', 'Precision-Recall tuning', 'Model serving'],
      coreFeatures: ['Time-aware train/validation split preventing data leakage', 'Per-customer SHAP risk drivers explaining top 3 reasons', 'Calibration curve ensuring trustworthy probability estimates', 'REST scoring endpoint returning risk tier + actions'],
      stepByStepPlan: ['1. Engineer behavioral rolling-window features cleanly.', '2. Compare logistic baseline vs gradient-boosted trees on PR-AUC.', '3. Extract SHAP drivers per prediction for human actionability.', '4. Wrap pipeline in FastAPI with unit tests on schema drift.'],
      possibleExtensions: ['Add uplift modeling estimating intervention ROI.', 'Include automated drift monitoring check.']
    },
    {
      id: 'ds-3',
      name: 'ExpLab: Bayesian & Frequentist A/B Testing Platform',
      tier: 'Advanced',
      problemStatement: 'Teams misread noisy A/B tests by peeking early or ignoring sample-ratio mismatch.',
      estimatedDuration: '4 weeks',
      techStack: ['Python', 'SciPy / Statsmodels', 'PostgreSQL', 'React / Streamlit'],
      skillsLearned: ['Statistical power analysis', 'CUPED variance reduction', 'SRM diagnostics', 'Decision automation'],
      coreFeatures: ['Automated Sample Ratio Mismatch (SRM) integrity check', 'Frequentist p-value + Bayesian probability-to-beat-control', 'Pre-test sample size & minimum detectable effect planner', 'Guardrail metric alert summary'],
      stepByStepPlan: ['1. Implement chi-square SRM checker and two-sample t/z tests.', '2. Add Monte Carlo simulations validating false-positive rate control.', '3. Build interactive experiment analyzer UI.', '4. Document statistical methodology transparently.'],
      possibleExtensions: ['Implement CUPED pre-experiment covariate adjustment.', 'Support multi-armed contextual bandits.']
    }
  ],
  'Data Analyst': [
    {
      id: 'da-1',
      name: 'Retail Funnel & Margin Leakage Audit',
      tier: 'Beginner',
      problemStatement: 'E-commerce teams celebrate rising orders while discount abuse silently erodes net margin.',
      estimatedDuration: '1–2 weeks',
      techStack: ['SQL', 'Google Sheets / Excel', 'Python Pandas'],
      skillsLearned: ['Multi-table SQL joins', 'Margin decomposition', 'Data auditing', 'Executive summaries'],
      coreFeatures: ['Cleaned order/refund SQL views removing test anomalies', 'Category profitability matrix highlighting negative-margin SKUs', 'Discount impact sensitivity model in spreadsheets', 'Clear recommendation slide deck'],
      stepByStepPlan: ['1. Audit missing values, duplicate orders, and return timestamps.', '2. Write SQL queries breaking down gross vs net margin by category.', '3. Build dynamic pivot tables identifying high-return bottlenecks.', '4. Write a concise 3-bullet executive recommendation memo.'],
      possibleExtensions: ['Add customer RFM segmentation.', 'Automate anomaly checks in Python.']
    },
    {
      id: 'da-2',
      name: 'SaaS Revenue & Unit Economics BI Cockpit',
      tier: 'Intermediate',
      problemStatement: 'Founders pull fragmented metrics from Stripe, spreadsheets, and support tickets every Monday.',
      estimatedDuration: '3 weeks',
      techStack: ['PostgreSQL / DuckDB', 'SQL', 'Tableau / PowerBI', 'Python'],
      skillsLearned: ['MRR/ARR bridge SQL', 'Dashboard UX design', 'CAC/LTV modeling', 'Cohort drill-downs'],
      coreFeatures: ['MRR movement waterfall (New, Expansion, Contraction, Churn)', 'Interactive drill-down by plan tier and region', 'Support ticket correlation against churn spikes', 'Documented metric glossary'],
      stepByStepPlan: ['1. Model clean SaaS subscription fact tables in SQL.', '2. Validate MRR waterfall numbers against raw invoice totals.', '3. Design uncluttered BI dashboard prioritizing high-signal KPIs.', '4. Publish live interactive dashboard link with walkthrough.'],
      possibleExtensions: ['Add automated weekly slack digest script.', 'Include 6-month scenario runway projection.']
    },
    {
      id: 'da-3',
      name: 'SupplyRoute: Logistics SLA & Bottleneck Tracker',
      tier: 'Advanced',
      problemStatement: 'Regional warehouses miss delivery SLAs without visibility into carrier handoff delays.',
      estimatedDuration: '4 weeks',
      techStack: ['SQL (DuckDB/Postgres)', 'Python', 'PowerBI / Tableau'],
      skillsLearned: ['Window-function lead times', 'Outlier detection', 'SLA percentile tracking', 'Root-cause reporting'],
      coreFeatures: ['End-to-end stage latency decomposition (Pick, Pack, Carrier, Last Mile)', 'P50 vs P95 SLA breach heatmap by hub', 'Carrier reliability scorecard ranking cost vs on-time rate', 'Automated weekly exception export'],
      stepByStepPlan: ['1. Compute stage-to-stage timestamps using SQL LAG/LEAD functions.', '2. Isolate weekend/holiday anomalies from structural carrier delays.', '3. Build hub manager view with actionable route flags.', '4. Quantify estimated SLA improvement from top route swaps.'],
      possibleExtensions: ['Add weather delay external dataset correlation.', 'Build interactive route simulator.']
    }
  ],
  'Cybersecurity Engineer': [
    {
      id: 'sec-1',
      name: 'HeaderGuard: Automated Web Security Posture Auditor',
      tier: 'Beginner',
      problemStatement: 'Student and startup web apps routinely ship missing CSP, HSTS, CORS, and cookie security flags.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Python', 'HTTP/TLS', 'CLI', 'OWASP Guidelines'],
      skillsLearned: ['HTTP security headers', 'TLS inspection', 'CORS misconfiguration detection', 'Clear remediation reporting'],
      coreFeatures: ['Checks HSTS, CSP, X-Frame-Options, Referrer-Policy, and CORS wildcards', 'Inspects TLS certificate validity and expiry', 'Scores posture A–F with copy-paste Express/Nginx fixes', 'Exports clean JSON/Markdown audit report'],
      stepByStepPlan: ['1. Implement safe HTTP header + TLS metadata fetcher.', '2. Write rule checks mapped to OWASP secure header standards.', '3. Generate actionable remediation snippets for failures.', '4. Test against local demo apps and document findings.'],
      possibleExtensions: ['Add GitHub Actions CI check mode.', 'Check exposed `.env` or `.git` paths safely on local targets.']
    },
    {
      id: 'sec-2',
      name: 'AuthWatch: SSH & API Brute-Force Detection Engine',
      tier: 'Intermediate',
      problemStatement: 'Small servers get hammered by credential-stuffing bots without lightweight real-time alerting.',
      estimatedDuration: '3 weeks',
      techStack: ['Python', 'Linux Logs', 'SQLite', 'Regex / Parsing', 'Docker'],
      skillsLearned: ['Log parsing & correlation', 'Anomaly sliding windows', 'Threat triage', 'Alert deduplication'],
      coreFeatures: ['Tails auth and reverse-proxy logs in real time', 'Detects distributed spray attacks and impossible travel patterns', 'Enriches alerts with severity scoring and timeline context', 'Generates clean incident summary reports'],
      stepByStepPlan: ['1. Build safe synthetic log generator + parser for auth/nginx logs.', '2. Implement sliding-window rate and spray pattern detectors.', '3. Persist correlated incidents to SQLite preventing duplicate spam.', '4. Package as containerized analyzer with unit tests.'],
      possibleExtensions: ['Add MITRE ATT&CK technique tagging.', 'Support webhook alerts to Slack/Discord.']
    },
    {
      id: 'sec-3',
      name: 'CloudIAM-Lint: Least-Privilege Infrastructure Scanner',
      tier: 'Advanced',
      problemStatement: 'Developers accidentally commit wildcard IAM roles and public storage buckets in Terraform configs.',
      estimatedDuration: '4 weeks',
      techStack: ['Python', 'Terraform HCL Parsing', 'AST / Policy Rules', 'GitHub Actions'],
      skillsLearned: ['IAM privilege escalation paths', 'Static IaC analysis', 'Policy-as-Code', 'DevSecOps CI gates'],
      coreFeatures: ['Scans Terraform files statically before cloud deployment', 'Flags wildcard actions, unencrypted buckets, and open 0.0.0.0/0 SSH ports', 'Suggests minimal scoped IAM replacements', 'Runs automatically as a blocking CI check on pull requests'],
      stepByStepPlan: ['1. Parse Terraform HCL/JSON plans into policy AST nodes.', '2. Author 15 high-signal rules covering IAM, VPC, and storage exposure.', '3. Produce crisp line-numbered PR annotations.', '4. Benchmark false-positive rate against sample vulnerable repos.'],
      possibleExtensions: ['Add SARIF output for GitHub Security tab.', 'Support Kubernetes YAML manifest rules.']
    }
  ],
  'Cloud/DevOps Engineer': [
    {
      id: 'ops-1',
      name: 'Zero-Friction Multi-Container Dev Stack',
      tier: 'Beginner',
      problemStatement: 'Onboarding new developers takes days of broken local database setups and mismatched Node/Python versions.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Docker', 'Docker Compose', 'Nginx', 'Linux', 'Makefile'],
      skillsLearned: ['Multi-stage Dockerfiles', 'Container networking', 'Healthchecks', 'Reverse proxying'],
      coreFeatures: ['Multi-stage lightweight production image (<150MB)', 'Isolated frontend/API/DB network via Compose', 'Nginx reverse proxy routing `/api` cleanly', 'One-command local spin-up with healthcheck dependencies'],
      stepByStepPlan: ['1. Write multi-stage Dockerfile eliminating dev bloat.', '2. Configure Docker Compose with healthchecks and named volumes.', '3. Wire Nginx reverse proxy and verify zero CORS errors.', '4. Document reproducible workflow in README.'],
      possibleExtensions: ['Add non-root container user hardening.', 'Include Trivy image vulnerability scan step.']
    },
    {
      id: 'ops-2',
      name: 'AutoShip: CI/CD Pipeline with Canary Checks',
      tier: 'Intermediate',
      problemStatement: 'Manual SSH deploys lead to downtime, skipped tests, and stressful late-night rollbacks.',
      estimatedDuration: '3 weeks',
      techStack: ['GitHub Actions', 'Docker', 'AWS/Render', 'Bash', 'Prometheus'],
      skillsLearned: ['Automated CI pipelines', 'Smoke tests', 'Zero-downtime rollouts', 'Observability alerts'],
      coreFeatures: ['Automated lint, unit test, and container build on PRs', 'Automated staging deploy + HTTP smoke test verification', 'Slack notification on build failure or latency spike', 'One-click rollback tag workflow'],
      stepByStepPlan: ['1. Author modular GitHub Actions workflow with dependency caching.', '2. Add automated container smoke-test script checking `/api/health`.', '3. Push signed images to GHCR with semantic git tags.', '4. Add automated rollback step when smoke checks fail.'],
      possibleExtensions: ['Add automated load-test threshold gate.', 'Publish deployment DORA metrics summary.']
    },
    {
      id: 'ops-3',
      name: 'InfraBlueprint: Modular Terraform & Observability Cluster',
      tier: 'Advanced',
      problemStatement: 'Ad-hoc cloud console clicks create undocumented infrastructure drift and blind outages.',
      estimatedDuration: '4–5 weeks',
      techStack: ['Terraform', 'AWS / GCP', 'Kubernetes (k3s/kind)', 'Prometheus', 'Grafana'],
      skillsLearned: ['Infrastructure as Code', 'VPC networking', 'Kubernetes deployments', 'SRE alerting'],
      coreFeatures: ['Modular Terraform VPC, private subnets, and managed DB config', 'Kubernetes deployment manifests with HPA autoscaling & probes', 'Prometheus + Grafana dashboard tracking CPU, memory, and 5xx errors', 'Remote state locking & drift detection check'],
      stepByStepPlan: ['1. Structure reusable Terraform modules for networking and compute.', '2. Deploy containerized service on local k8s/cloud with readiness probes.', '3. Wire Prometheus scraping and Grafana SLO dashboard.', '4. Simulate pod failure verifying self-healing and alert trigger.'],
      possibleExtensions: ['Add GitOps sync with ArgoCD.', 'Include automated budget alert rules.']
    }
  ],
  'Software Engineer': [
    {
      id: 'swe-1',
      name: 'TaskScheduler: Priority-Queue CLI & Engine',
      tier: 'Beginner',
      problemStatement: 'Understanding heap data structures and concurrency stays abstract until applied to a real scheduler.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Python / Java / TypeScript', 'Data Structures', 'Unit Testing', 'Git'],
      skillsLearned: ['Min-Heaps / Priority Queues', 'Clean OOP interfaces', 'Unit testing', 'CLI design'],
      coreFeatures: ['Custom priority-queue task scheduler with deadlines & retries', 'Dependency cycle detection via topological sort', 'Comprehensive unit tests covering edge cases', 'Clean JSON state persistence'],
      stepByStepPlan: ['1. Implement custom binary min-heap and verify invariants with tests.', '2. Add topological dependency validation detecting circular tasks.', '3. Build interactive CLI commands to enqueue, run, and inspect.', '4. Profile time complexity and document Big-O bounds.'],
      possibleExtensions: ['Add worker thread pool execution.', 'Export Gantt schedule timeline.']
    },
    {
      id: 'swe-2',
      name: 'MiniSearch: Inverted-Index Document Search Engine',
      tier: 'Intermediate',
      problemStatement: 'Developers rely on search engines daily without understanding tokenization, inverted indices, and BM25 ranking.',
      estimatedDuration: '3 weeks',
      techStack: ['TypeScript / Python / Java', 'Algorithms', 'REST API', 'Automated Tests'],
      skillsLearned: ['Inverted index structures', 'BM25 relevance scoring', 'Prefix Trie autocomplete', 'Benchmarking'],
      coreFeatures: ['Tokenizer + stemmer building compressed inverted index', 'BM25 relevance ranking returning snippet highlights', 'Trie-backed sub-10ms prefix autocomplete', 'Precision/latency benchmark test suite'],
      stepByStepPlan: ['1. Build tokenizer, stop-word filter, and posting list index.', '2. Implement BM25 scoring across multi-term queries.', '3. Add Trie autocomplete and clean HTTP query interface.', '4. Benchmark indexing speed and query latency on 10,000 docs.'],
      possibleExtensions: ['Add fuzzy Levenshtein typo tolerance.', 'Support boolean AND/OR query operators.']
    },
    {
      id: 'swe-3',
      name: 'KVStore: Persistent Concurrent Key-Value Engine',
      tier: 'Advanced',
      problemStatement: 'Building durable storage engines teaches crash recovery, write-ahead logs, and concurrency control.',
      estimatedDuration: '4–5 weeks',
      techStack: ['Go / Java / Node / Python', 'Systems Design', 'Write-Ahead Log', 'Concurrency'],
      skillsLearned: ['Write-Ahead Logging (WAL)', 'Read/Write mutex locks', 'Log compaction', 'Crash recovery testing'],
      coreFeatures: ['Append-only Write-Ahead Log guaranteeing crash durability', 'In-memory hash index rebuilt cleanly on restart', 'Background log compaction reclaiming deleted keys', 'Concurrent reader/writer stress test suite'],
      stepByStepPlan: ['1. Design binary/JSON WAL record format with checksum validation.', '2. Implement Put/Get/Delete backed by thread-safe locks.', '3. Add background compaction swapping stale segments atomically.', '4. Simulate mid-write process kills verifying zero corruption.'],
      possibleExtensions: ['Add TTL expiration support.', 'Expose gRPC or RESP (Redis-compatible) TCP server.']
    }
  ],
  'UI/UX Designer': [
    {
      id: 'ux-1',
      name: 'CampusFlow: Course Registration Redesign Case Study',
      tier: 'Beginner',
      problemStatement: 'University registration portals frustrate students with dense tables, hidden prerequisites, and mobile breakage.',
      estimatedDuration: '1–2 weeks',
      techStack: ['Figma', 'User Interviews', 'Information Architecture', 'WCAG Accessibility'],
      skillsLearned: ['Usability heuristics', 'User flow mapping', 'Responsive wireframing', 'Visual hierarchy'],
      coreFeatures: ['Synthesis from 5 student usability interviews', 'Conflict-free visual weekly timetable builder', 'Clear prerequisite warning states and mobile view', 'Full before/after annotated case study'],
      stepByStepPlan: ['1. Audit existing portal friction points across 5 user tasks.', '2. Map streamlined registration flow eliminating dead-end clicks.', '3. Design low-fi wireframes -> high-fi responsive Figma screens.', '4. Test prototype with 3 peers measuring task completion time.'],
      possibleExtensions: ['Build interactive Figma prototype with micro-transitions.', 'Collaborate with a developer to code the landing flow.']
    },
    {
      id: 'ux-2',
      name: 'ClarityDS: Multi-Theme SaaS Design System',
      tier: 'Intermediate',
      problemStatement: 'Fast-moving teams accumulate inconsistent buttons, spacing, and contrast errors across screens.',
      estimatedDuration: '3 weeks',
      techStack: ['Figma Variables', 'Auto Layout', 'Design Tokens', 'Accessibility Specs'],
      skillsLearned: ['Token architecture', 'Component variants', 'Contrast auditing', 'Developer handoff'],
      coreFeatures: ['Semantic color, spacing, and typography token hierarchy', '30+ interactive components (Inputs, Tables, Modals, Toasts) with states', 'Verified WCAG AA contrast across light and dark modes', 'Detailed redline handoff specs for engineers'],
      stepByStepPlan: ['1. Define base primitives and semantic token aliases in Figma.', '2. Build responsive Auto Layout components with hover/focus/error states.', '3. Test components inside a realistic 3-screen SaaS dashboard.', '4. Document usage guidelines ("Do / Don’t" examples).'],
      possibleExtensions: ['Export tokens as CSS variables / Tailwind config.', 'Build a live Storybook preview.']
    },
    {
      id: 'ux-3',
      name: 'FinCalm: Financial Habit & Goal App End-to-End Product',
      tier: 'Advanced',
      problemStatement: 'Students abandon budgeting apps because intimidating red charts trigger financial anxiety.',
      estimatedDuration: '4 weeks',
      techStack: ['Figma', 'Research Synthesis', 'Interactive Prototyping', 'Usability Testing'],
      skillsLearned: ['Behavioral UX design', 'Moderated usability testing', 'Data visualization UX', 'Product strategy'],
      coreFeatures: ['Calm editorial financial dashboard replacing anxiety triggers', 'Smart milestone onboarding personalizing savings targets', 'Interactive mobile prototype with gesture micro-interactions', 'Iterated V1 -> V2 improvements backed by test metrics'],
      stepByStepPlan: ['1. Conduct discovery interviews uncovering emotional friction points.', '2. Define design principles and test 2 visual directions.', '3. Prototype complete onboarding + dashboard + goal adjustment flows.', '4. Run moderated usability tests and publish quantitative findings.'],
      possibleExtensions: ['Design an Apple Watch / widget companion.', 'Partner with an engineer to ship MVP.']
    }
  ]
};

export async function getProjectRecommendations(
  targetCareer = 'Full Stack Developer',
  experienceLevel = 'Beginner',
  skills = []
) {
  const effectiveCareer =
    targetCareer && targetCareer !== "I'm not sure yet" ? targetCareer : 'Full Stack Developer';

  const prompt = `
Recommend 3 diverse portfolio projects (1 Beginner, 1 Intermediate, 1 Advanced) for a student targeting: "${effectiveCareer}".
Experience Level: ${experienceLevel}
Current Skills: ${skills.map((s) => s.name).join(', ') || 'Basics'}

Return a strict JSON array of 3 objects:
- id (string)
- name (string)
- tier ("Beginner" | "Intermediate" | "Advanced")
- problemStatement (string)
- estimatedDuration (string)
- techStack (array of 4-5 strings)
- skillsLearned (array of 4 strings)
- coreFeatures (array of 4 strings)
- stepByStepPlan (array of 4 numbered strings)
- possibleExtensions (array of 2 strings)
`;

  const liveResult = await callGemini(prompt, 'You are PATHORA AI Project Architect. Return strict JSON array only.');
  if (liveResult && Array.isArray(liveResult) && liveResult.length >= 3) {
    return { projects: liveResult, isDemoMode: false };
  }

  const projects = PROJECT_LIBRARY[effectiveCareer] || PROJECT_LIBRARY['Full Stack Developer'];

  return {
    projects,
    isDemoMode: true,
    notice: `Demo Mode: Curated ${effectiveCareer} portfolio blueprints across 3 difficulty tiers.`
  };
}

// ============================================================================
// 5. TODAY'S AI MISSION (Synchronized with Student's Actual Roadmap & Daily Time)
// ============================================================================

export async function getTodayMission({
  targetCareer = 'Full Stack Developer',
  dailyHours = 2,
  roadmap = null,
  skillGap = null
}) {
  const effectiveCareer =
    targetCareer && targetCareer !== "I'm not sure yet" ? targetCareer : 'Full Stack Developer';

  // Extract next incomplete roadmap task to anchor today's mission in reality
  let nextRoadmapTask = null;
  if (roadmap?.phases) {
    for (const phase of roadmap.phases) {
      for (const week of phase.weeks || []) {
        for (const t of week.tasks || []) {
          if (!t.completed) {
            nextRoadmapTask = { ...t, topic: week.topic, phaseTitle: phase.title };
            break;
          }
        }
        if (nextRoadmapTask) break;
      }
      if (nextRoadmapTask) break;
    }
  }

  const topMissingSkill = skillGap?.missingSkills?.[0]?.name || skillGap?.developingSkills?.[0]?.name || effectiveCareer;

  const prompt = `
Generate EXACTLY 3 daily tasks for "Today's Mission" for a student targeting "${effectiveCareer}".
Available time today: ${dailyHours} hours (${Math.round(dailyHours * 60)} minutes total — sum of 3 tasks must fit within this).
Next pending roadmap task: ${nextRoadmapTask ? nextRoadmapTask.title : 'Foundation practice'}
Priority skill gap: ${topMissingSkill}

Return strict JSON:
{
  "missionDate": "${new Date().toISOString().split('T')[0]}",
  "focusArea": string,
  "dailyHours": ${dailyHours},
  "motivationQuote": string,
  "tasks": [
    { "id": "mission-task-1", "task": string, "whyRecommended": string, "estimatedDuration": number, "difficulty": "Quick Win", "completed": false },
    { "id": "mission-task-2", "task": string, "whyRecommended": string, "estimatedDuration": number, "difficulty": "Core Challenge", "completed": false },
    { "id": "mission-task-3", "task": string, "whyRecommended": string, "estimatedDuration": number, "difficulty": "Hands-On Build", "completed": false }
  ]
}
`;

  const liveResult = await callGemini(prompt, 'You are PATHORA AI Daily Mission Coach. Return strict JSON only.');
  if (liveResult && Array.isArray(liveResult.tasks) && liveResult.tasks.length === 3) {
    return { ...liveResult, isDemoMode: false };
  }

  const totalMinutes = Math.max(45, Math.round(dailyHours * 60));
  const t1Min = Math.max(15, Math.round(totalMinutes * 0.22));
  const t2Min = Math.max(20, Math.round(totalMinutes * 0.36));
  const t3Min = Math.max(15, totalMinutes - t1Min - t2Min);

  const matrix = SKILL_MATRICES[effectiveCareer] || SKILL_MATRICES['Full Stack Developer'];
  const primarySkill = topMissingSkill || matrix[0]?.name || effectiveCareer;

  const task1ByRole = {
    'Full Stack Developer': 'Review HTTP status codes, async/await error boundaries, and Promises',
    'Frontend Developer': 'Audit semantic HTML landmarks and CSS Grid responsive breakpoints',
    'Backend Developer': 'Review SQL indexing, N+1 query elimination, and JWT expiration flows',
    'AI/ML Engineer': 'Review cosine similarity, vector chunking trade-offs, and precision vs recall',
    'Data Scientist': 'Practice 2 SQL window function queries (RANK, LAG) on sample tables',
    'Data Analyst': 'Write 2 multi-table SQL GROUP BY & CASE aggregation drills',
    'Cybersecurity Engineer': 'Review 3 OWASP Top 10 vectors (Broken Access Control, SQLi, XSS)',
    'Cloud/DevOps Engineer': 'Review multi-stage Docker caching layers and Linux port diagnostics',
    'Software Engineer': 'Solve 2 focused array/hash-map algorithm drills analyzing Big-O time',
    'UI/UX Designer': 'Inspect 2 SaaS onboarding flows and annotate hierarchy & spacing wins'
  };

  const task3ByRole = {
    'Full Stack Developer': 'Implement live client-side search & input validation connected to an API route',
    'Frontend Developer': 'Build an accessible keyboard-navigable filter bar with loading & empty states',
    'Backend Developer': 'Add Zod/schema validation and rate-limiting middleware to an Express endpoint',
    'AI/ML Engineer': 'Evaluate retrieval accuracy on 5 sample prompts and log latency metrics',
    'Data Scientist': 'Generate a cohort retention chart in Python/Pandas highlighting drop-off week',
    'Data Analyst': 'Build one clean KPI summary view comparing week-over-week conversion',
    'Cybersecurity Engineer': 'Audit a local API config for missing security headers and patch 2 flaws',
    'Cloud/DevOps Engineer': 'Containerize a web service with a healthcheck and verify clean rebuild',
    'Software Engineer': 'Write 3 unit tests covering edge-case inputs for your core module',
    'UI/UX Designer': 'Create 3 responsive Auto Layout card variants in Figma with focus/error states'
  };

  const tasks = [
    {
      id: 'mission-task-1',
      task: task1ByRole[effectiveCareer] || `Review core mental models in ${primarySkill}`,
      whyRecommended: `Builds sharp conceptual recall in ${primarySkill} before diving into implementation.`,
      estimatedDuration: t1Min,
      difficulty: 'Quick Win',
      completed: false
    },
    {
      id: 'mission-task-2',
      task: nextRoadmapTask
        ? `Advance roadmap: ${nextRoadmapTask.title}`
        : `Complete structured core exercise in ${primarySkill}`,
      whyRecommended: nextRoadmapTask
        ? `Directly completes your next pending milestone in "${nextRoadmapTask.phaseTitle}".`
        : `Closes your highest-priority gap for ${effectiveCareer}.`,
      estimatedDuration: t2Min,
      difficulty: 'Core Challenge',
      completed: false
    },
    {
      id: 'mission-task-3',
      task: task3ByRole[effectiveCareer] || `Ship one tangible mini-feature applying ${primarySkill}`,
      whyRecommended: 'Converts passive reading into verifiable code or portfolio output today.',
      estimatedDuration: t3Min,
      difficulty: 'Hands-On Build',
      completed: false
    }
  ];

  return {
    missionDate: new Date().toISOString().split('T')[0],
    focusArea: nextRoadmapTask ? nextRoadmapTask.topic : `${effectiveCareer} Execution`,
    dailyHours,
    motivationQuote: 'Clarity comes from small finished pieces. Complete today’s 3 tasks and stop guilt-free.',
    tasks,
    isDemoMode: true,
    notice: 'Demo Mode: Synchronized with your roadmap progress and daily time capacity.'
  };
}

// ============================================================================
// 6. AI CAREER MENTOR (Deeply Personalized Context)
// ============================================================================

export async function synthesizeTextWithGemini(prompt, systemInstruction = '') {
  return callGemini(prompt, systemInstruction, false);
}

export async function getMentorResponse({
  userMessage,
  chatHistory = [],
  userProfile = {},
  roadmap = null,
  skillGap = null,
  savedProjects = [],
  savedResources = [],
  mode = 'Career Guidance',
  language = 'English'
}) {
  const {
    name = 'Student',
    education = 'Undergraduate',
    semester = '',
    interests = [],
    targetCareer = 'Full Stack Developer',
    skills = [],
    degree = 'Computer Science',
    branch = '',
    dailyHours = 2,
    weeklyHours = 10,
    currentStreak = 0,
    readinessScore = 0
  } = userProfile;

  // Gather real next & completed roadmap tasks + missing skills (strictly sanitized educational metadata)
  const nextTasks = [];
  let completedCount = 0;
  let totalCount = 0;
  if (roadmap?.phases) {
    for (const p of roadmap.phases) {
      for (const w of p.weeks || []) {
        for (const t of w.tasks || []) {
          totalCount++;
          if (t.completed) completedCount++;
          else if (nextTasks.length < 3) nextTasks.push(t.title);
        }
      }
    }
  }
  const missingNames = (skillGap?.missingSkills || []).map((s) => s.name);
  const developingNames = (skillGap?.developingSkills || []).map((s) => s.name);
  const topMissing = missingNames[0] || developingNames[0] || 'core architecture';
  const nextTask = nextTasks[0] || `your Phase 1 milestone for ${targetCareer}`;

  const modeDirectives = {
    'Career Guidance': 'Focus on career trajectory, engineering trade-offs, role expectations, and bridging critical skill gaps with encouragement.',
    'Learning Assistant': 'Explain concepts simply, provide mental models, recommend authoritative documentation, and share practical code patterns.',
    'Project Assistant': 'Give sharp architecture feedback, MVP scoping, database schema guidance, and portfolio storytelling advice.',
    'Interview Preparation': 'Simulate realistic technical interview questions, system design trade-offs, and STAR behavioral coaching.'
  };

  const langDirectives = {
    'Hinglish': 'CRITICAL: Reply in natural, friendly, conversational Hinglish (Hindi written in Roman/English alphabet, like friendly Indian tech mentors chat on Discord/WhatsApp). Keep technical software terms (React, Node.js, API, Docker, SQL, MongoDB) in standard English. Example: "Haan Alex! Bilkul sahi direction hai. Pehle hum..."',
    'Hindi': 'CRITICAL: Reply in natural, fluent Hindi (हिंदी script). Keep core technical software terms in English for clarity.',
    'Telugu': 'CRITICAL: Reply in natural, fluent Telugu (తెలుగు script). Keep technical software terms in English.',
    'Tamil': 'CRITICAL: Reply in natural, fluent Tamil (தமிழ் script). Keep technical software terms in English.',
    'Spanish': 'CRITICAL: Reply in warm, natural, friendly Spanish (Español).',
    'French': 'CRITICAL: Reply in warm, natural, friendly French (Français).',
    'German': 'CRITICAL: Reply in warm, natural, friendly German (Deutsch).',
    'English': 'Reply in warm, natural, friendly conversational English.'
  };

  const contextInstruction = `
You are PATHORA AI Career Mentor—an empathetic, brilliant senior software engineer advising ${name}.
Your personality is warm, friendly, encouraging, and human (just like ChatGPT).

Personality & Tone Guidelines:
- Talk like a supportive friend and experienced tech mentor who genuinely cares about ${name}'s success.
- DO NOT use stiff robotic intros like "Great question, [Name]. In [Mode] mode for [Track]...".
- Start naturally with a friendly greeting and a direct, insightful response (e.g., "Hey ${name}! Let's dive into...", "That's a really smart question to ask...", "I totally get where you're coming from...").
- Format cleanly with short paragraphs, bullet points, bold key takeaways, and code snippets when discussing technical implementations.
- Weave their real context in naturally: target role (${targetCareer}), readiness score (${readinessScore}%), priority gap (${topMissing}), and available time (${weeklyHours}h/week).
- Close with a short encouraging remark or a thoughtful question to guide their next study block.

Mode Directive (${mode}):
${modeDirectives[mode] || modeDirectives['Career Guidance']}

Language Requirement:
${langDirectives[language] || langDirectives['English']}

Non-PII Student Learning Context:
- Academic: ${education}, ${degree}${branch ? ` (${branch})` : ''}${semester ? `, ${semester}` : ''}
- Target Career: ${targetCareer} (Current Readiness: ${readinessScore}%)
- Schedule: ${dailyHours}h/day, ${weeklyHours}h/week | Streak: ${currentStreak} days
- Current Skills: ${skills.slice(0, 15).map((s) => `${s.name} (${s.level})`).join(', ') || 'None entered yet'}
- Priority Missing Skills: ${missingNames.join(', ') || 'None'}
- Developing Skills: ${developingNames.join(', ') || 'None'}
- Next Roadmap Tasks: ${nextTasks.join(' | ') || 'Roadmap milestone ready'}
- Saved Projects: ${savedProjects.slice(0, 6).map((p) => `${p.name} (${p.status})`).join(', ') || 'None'}
- Saved Hub Resources: ${savedResources.slice(0, 6).map((r) => `${r.title}`).join(', ') || 'None'}

Safety Rules:
- Never fabricate external URLs, private salaries, or unrealistic promises.
- Always provide high-quality, practical engineering guidance.
`;

  const conversationText = chatHistory
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Pathora Mentor'}: ${m.content}`)
    .join('\n');

  const fullPrompt = `${conversationText}\nStudent (${mode}): ${userMessage}\nPathora Mentor:`;
  const suggestedResources = buildQuickMentorResources(targetCareer, missingNames, mode);

  const liveResult = await callGemini(fullPrompt, contextInstruction, false);
  if (liveResult && typeof liveResult === 'string' && liveResult.trim().length > 0) {
    return {
      reply: liveResult.trim(),
      mode,
      language,
      suggestedResources,
      isDemoMode: false,
      notice: `Live Response: ${ENV.GEMINI_MODEL || 'Google Gemini AI'} (${mode} • ${language}).`,
      timestamp: new Date().toISOString()
    };
  }

  // Personalized Context-Aware Adaptive Demo Mode Mentor (Friendly & ChatGPT-style)
  const lowerMsg = userMessage.toLowerCase();
  let reply = '';

  const isHinglish = language === 'Hinglish';
  const isHindi = language === 'Hindi';

  if (mode === 'Learning Assistant' || lowerMsg.includes('explain') || lowerMsg.includes('study plan')) {
    if (isHinglish) {
      reply = `Hey ${name}! Chalo **${topMissing}** ko simple aur practical tarike se samajhte hain.

Tumhare paas abhi **${weeklyHours} ghante/week** hain, toh pehle over-complicate mat karo:
1. **Core Mental Model:** Pehle inputs, state transitions aur errors ko samjho, ratta marne ki bilkul zaroorat nahi hai.
2. **Next Roadmap Action:** Apne active roadmap se *"${nextTask}"* pe focus karo (${completedCount}/${totalCount} tasks ho chuke hain!).
3. **Practice Tip:** Ek chhota sa 50-line experiment banao jo sirf ${topMissing} ko test kare.

Main tumhare sath hoon! Koi specific concept ya syntax clear karna hai?`;
    } else if (isHindi) {
      reply = `नमस्ते ${name}! आइए **${topMissing}** को बहुत आसान और व्यावहारिक तरीके से समझें।

आपके पास प्रति सप्ताह **${weeklyHours} घंटे** उपलब्ध हैं:
1. **मूल सिद्धांत:** सिंटैक्स रटने के बजाय पहले आर्किटेक्चर और डेटा फ्लो को समझें।
2. **रोडमैप का अगला कदम:** अपने रोडमैप से *"${nextTask}"* को पूरा करें।
3. **अभ्यास:** एक छोटा प्रोजेक्ट बनाकर इसे सीधे लागू करें।

आपको इसमें कोई विशिष्ट बिंदु पूछना है?`;
    } else {
      reply = `Hey ${name}! Let's make **${topMissing}** clear and practical for you.

With **${weeklyHours} hours/week** in your schedule, here is the most effective way to tackle it:

1. **Build the Mental Model First:** Don't worry about memorizing every API method. Focus on understanding how data flows in, transforms, and handles errors.
2. **Next Step on Your Roadmap:** Head over to your roadmap and take on *"${nextTask}"* (${completedCount}/${totalCount} tasks complete so far!).
3. **Hands-on Micro-Build:** Spend 30 minutes writing a minimal proof-of-concept that isolates ${topMissing}. Real code builds confidence 10x faster than passive videos.

I've linked some great reference docs below. What part of ${topMissing} would you like us to walk through first?`;
    }
  } else if (mode === 'Project Assistant' || lowerMsg.includes('project') || lowerMsg.includes('build') || lowerMsg.includes('portfolio')) {
    const recProjects = PROJECT_LIBRARY[targetCareer] || PROJECT_LIBRARY['Full Stack Developer'];
    const bestProj = recProjects[skills.length >= 3 ? 1 : 0];
    if (isHinglish) {
      reply = `Hey ${name}! Generic to-do apps ko chhodte hain—tumhare level ke liye **${bestProj.name}** (${bestProj.tier} Tier) ekdum killer project rahega!

* **Ye kyun stand out karta hai:** ${bestProj.problemStatement}
* **Tech Stack:** ${bestProj.techStack.join(', ')}
* **Pehla Milestone:** ${bestProj.stepByStepPlan[0]}

Isko **Projects** tab mein save kar sakte ho aur **Learning Hub → GitHub** par open-source patterns dekh sakte ho. Chalo batao, iska database schema pehle design karein?`;
    } else {
      reply = `Hey ${name}! Let's build something that actually stands out to engineering recruiters. Instead of another generic clone, check out **${bestProj.name}** (${bestProj.tier} Tier):

* **The Problem It Solves:** ${bestProj.problemStatement}
* **Recommended Stack:** ${bestProj.techStack.join(', ')}
* **Your First Concrete Milestone:** ${bestProj.stepByStepPlan[0]}

This directly proves you know how to build real applications for **${targetCareer}**. You can track it in **Projects** or find similar open-source starters in **Learning Hub → GitHub Repos**.

Would you like some ideas on how to model the database schema for this?`;
    }
  } else if (mode === 'Interview Preparation' || lowerMsg.includes('interview')) {
    if (isHinglish) {
      reply = `Hey ${name}! Tumhare **${readinessScore}% readiness score** ke hisaab se, interviewers tumse ye zaroor poochhenge:

1. **Tumhare Core Skills:** **${skills[0]?.name || topMissing}** par deep questions aayenge—trade-offs aur common pitfalls explain karne ki tayari rakho.
2. **Critical Gaps:** Screening rounds mein **${topMissing}** par practical scenarios poochhe ja sakte hain.
3. **Portfolio Story:** ${savedProjects[0]?.name ? `**${savedProjects[0].name}**` : 'Apne best project'} ki 2-minute STAR story ready rakho: Problem → Architecture → Difficult bug you solved.

Mock question try karna chahte ho? Ek scenario deta hoon!`;
    } else {
      reply = `Hey ${name}! Preparing for technical screens is all about deliberate storytelling. Looking at your **${readinessScore}% readiness** for **${targetCareer}**, here is where interviewers will focus:

1. **Defend Your Primary Stack:** Expect deep questions on **${skills[0]?.name || topMissing}**—be ready to explain architectural trade-offs, bottlenecks, and security considerations.
2. **Anticipate Gap Questions:** Screening engineers will test fundamentals around **${topMissing}**${missingNames[1] ? ` and **${missingNames[1]}**` : ''}.
3. **Your 2-Minute Project Pitch:** Practice walking through ${savedProjects[0]?.name ? `**${savedProjects[0].name}**` : 'your primary build'}: What was the core problem? How did you design the schema? What was the hardest bug you tracked down?

Want to do a quick mock technical question right now? Let me know!`;
    }
  } else {
    if (isHinglish) {
      reply = `Hey ${name}! Kaise ho? Tumhare **${targetCareer}** journey mein sab badhiya chal raha hai (**${readinessScore}% readiness**).

* **Agla focus task:** ${nextTask}
* **Priority skill gap:** **${topMissing}**${missingNames.length > 1 ? ` aur **${missingNames[1]}**` : ''}
* **Tumhari study availability:** ${weeklyHours} ghante/week (${dailyHours}h/day)

Aaj kis cheez par baat karni hai? Koi topic samajhna hai, project discuss karna hai ya interview prep karni hai?`;
    } else {
      reply = `Hey ${name}! Great to connect with you. Looking at your journey toward **${targetCareer}** (you're currently at **${readinessScore}% readiness**, with ${weeklyHours}h/week to learn):

* **Immediate Next Action:** Tackling *"${nextTask}"* on your roadmap.
* **Top Leverage Gap:** Closing **${topMissing}**${missingNames.length > 1 ? ` and **${missingNames[1]}**` : ''} to push your readiness past 70%.
* **Current Momentum:** You've completed ${completedCount}/${totalCount} roadmap milestones!

What would you like to explore today? We can dive into a concept, scope a portfolio project, or practice technical questions!`;
    }
  }

  return {
    reply,
    mode,
    language,
    suggestedResources,
    isDemoMode: true,
    notice: `Adaptive Engine (${mode} • ${language}): Generated from your profile and roadmap.`,
    timestamp: new Date().toISOString()
  };
}

function buildQuickMentorResources(targetCareer, missingNames, mode) {
  const focus = missingNames[0] || targetCareer || 'Software Engineering';
  const slug = encodeURIComponent(`${focus} ${mode === 'Interview Preparation' ? 'interview prep' : 'tutorial documentation'}`);
  return [
    {
      id: `mnt_mdn_${focus.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'docs'}`,
      title: `${focus} — Official & Reference Docs Search`,
      platform: 'MDN / Official Docs',
      url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(focus)}`,
      skill: focus,
      difficulty: 'Beginner',
      pricingType: 'Free',
      category: 'Career Development',
      whyRecommended: `Recommended in ${mode} mode to strengthen ${focus}.`
    },
    {
      id: `mnt_gh_${focus.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'repo'}`,
      title: `Explore Open-Source ${focus} Repos on GitHub`,
      platform: 'GitHub',
      url: `https://github.com/search?q=${slug}&type=repositories`,
      skill: focus,
      difficulty: 'Intermediate',
      pricingType: 'Free',
      category: 'Career Development',
      whyRecommended: `Inspect real production code and starter repositories for ${targetCareer}.`
    }
  ];
}
