import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Target,
  Map,
  Zap,
  MessageSquare,
  FolderGit2,
  ChevronRight
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import BrandMark from '../components/BrandMark.jsx';
import Footer from '../components/Footer.jsx';
import IntroAnimation, { shouldShowIntroOnLanding } from '../components/IntroAnimation.jsx';

const PREVIEW_TRACKS = {
  'Full Stack': {
    role: 'Full Stack Developer',
    pace: '12h / week • 3 months',
    readiness: 68,
    gap: 'Databases & Indexing',
    tasks: [
      { id: 'p1', label: 'Review Promises & async/await error boundaries', mins: 25, type: 'Quick Win', done: true },
      { id: 'p2', label: 'Implement JWT middleware + protected route validation', mins: 45, type: 'Core Challenge', done: false },
      { id: 'p3', label: 'Wire React filter bar to indexed Express query', mins: 50, type: 'Hands-On Build', done: false }
    ]
  },
  'AI / ML': {
    role: 'AI/ML Engineer',
    pace: '15h / week • 3 months',
    readiness: 54,
    gap: 'RAG Retrieval Evaluation',
    tasks: [
      { id: 'p1', label: 'Review cosine similarity & chunk overlap trade-offs', mins: 20, type: 'Quick Win', done: true },
      { id: 'p2', label: 'Implement hybrid BM25 + vector ranking in Python', mins: 55, type: 'Core Challenge', done: false },
      { id: 'p3', label: 'Benchmark retrieval recall on 15 test queries', mins: 45, type: 'Hands-On Build', done: false }
    ]
  },
  'Cybersecurity': {
    role: 'Cybersecurity Engineer',
    pace: '10h / week • 3 months',
    readiness: 61,
    gap: 'OWASP Top 10 & AppSec',
    tasks: [
      { id: 'p1', label: 'Inspect TLS handshake & missing CSP headers', mins: 20, type: 'Quick Win', done: true },
      { id: 'p2', label: 'Audit sample Express API for broken access control', mins: 45, type: 'Core Challenge', done: false },
      { id: 'p3', label: 'Write Python header-security checker script', mins: 55, type: 'Hands-On Build', done: false }
    ]
  }
};

const CAREER_DIRECTORY = [
  {
    title: 'Full Stack Developer',
    level: 'Moderate',
    summary: 'Unite interactive React interfaces with resilient server APIs, databases, and cloud deployments.',
    dayToDay: 'Build user flows, design REST endpoints, optimize SQL/NoSQL schemas, ship tested features.',
    skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker']
  },
  {
    title: 'AI / ML Engineer',
    level: 'Challenging',
    summary: 'Train, evaluate, and serve predictive machine learning models and grounded LLM applications.',
    dayToDay: 'Curate training data, build RAG retrieval pipelines, benchmark inference latency, deploy FastAPI.',
    skills: ['Python', 'PyTorch', 'Scikit-Learn', 'Vector DBs', 'FastAPI']
  },
  {
    title: 'Data Analyst',
    level: 'Beginner-Friendly',
    summary: 'Turn operational data into clear executive KPIs, cohort insights, and strategic diagnostics.',
    dayToDay: 'Write SQL aggregations, audit metric anomalies, build interactive BI dashboards, advise product teams.',
    skills: ['SQL', 'Spreadsheets', 'Tableau / PowerBI', 'Python Pandas']
  },
  {
    title: 'Cloud / DevOps Engineer',
    level: 'Moderate',
    summary: 'Automate containerized delivery pipelines, infrastructure-as-code, and system observability.',
    dayToDay: 'Containerize services, author GitHub Actions CI/CD, provision Terraform VPCs, monitor SLOs.',
    skills: ['Linux', 'Docker', 'AWS', 'Terraform', 'GitHub Actions']
  },
  {
    title: 'Cybersecurity Engineer',
    level: 'Moderate',
    summary: 'Harden web applications, cloud IAM boundaries, and networks through proactive defense.',
    dayToDay: 'Run threat modeling, patch OWASP vulnerabilities, inspect logs, automate security checks.',
    skills: ['TCP/IP', 'Linux', 'OWASP Top 10', 'Cloud IAM', 'Python']
  },
  {
    title: 'UI / UX Designer',
    level: 'Beginner-Friendly',
    summary: 'Shape intuitive product journeys, accessible design systems, and validated user prototypes.',
    dayToDay: 'Interview students/users, map user flows, build Figma component systems, test prototypes.',
    skills: ['Figma', 'User Research', 'Design Systems', 'Accessibility']
  }
];

export default function LandingPage({ user, onOpenAuth, onNavigate, onNavigatePath }) {
  const [previewKey, setPreviewKey] = useState('Full Stack');
  const [checkedPreviewIds, setCheckedPreviewIds] = useState({ p1: true });
  const [selectedCareerIdx, setSelectedCareerIdx] = useState(0);
  const [showIntro, setShowIntro] = useState(() => !user && shouldShowIntroOnLanding());

  const preview = PREVIEW_TRACKS[previewKey];
  const togglePreviewTask = (id) => {
    setCheckedPreviewIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const completedCount = preview.tasks.filter((t) => checkedPreviewIds[t.id]).length;
  const activeCareer = CAREER_DIRECTORY[selectedCareerIdx];

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      {showIntro && <IntroAnimation onComplete={() => setShowIntro(false)} />}

      <Navbar user={user} onOpenAuth={onOpenAuth} onNavigate={onNavigate} onNavigatePath={onNavigatePath} />

      {/* HERO SECTION — Asymmetric Editorial Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200 text-xs font-medium text-stone-700">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>PATHORA — AI Career Navigator</span>
            </div>

            <h1 className="type-display text-slate-900">
              Your potential deserves{' '}
              <span className="font-editorial italic font-normal text-blue-600">
                a clear direction.
              </span>
            </h1>

            <p className="type-body-lg text-stone-600 max-w-xl">
              Discover the right technology career, understand your skill gaps and follow a personalized path toward becoming industry-ready.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              {user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors shadow-xs"
                  >
                    <span>Discover My Career</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToHowItWorks}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-stone-50 text-slate-800 border border-stone-200 text-sm font-semibold transition-colors"
                  >
                    <span>Explore How It Works</span>
                  </button>
                </>
              )}
            </div>

            {!user && (
              <div className="text-xs text-stone-500">
                Want to inspect the interface immediately?{' '}
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-2"
                >
                  Open Live Demo Workspace
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-stone-200/80 grid grid-cols-3 gap-4 max-w-md text-xs">
              <div>
                <div className="font-bold text-slate-900">10 Tech Tracks</div>
                <div className="text-stone-500 mt-0.5">Role-calibrated benchmarks</div>
              </div>
              <div>
                <div className="font-bold text-slate-900">Connected Learning Hub</div>
                <div className="text-stone-500 mt-0.5">Docs, GitHub &amp; Tutorials</div>
              </div>
              <div>
                <div className="font-bold text-slate-900">Honest Telemetry</div>
                <div className="text-stone-500 mt-0.5">Zero fabricated metrics</div>
              </div>
            </div>
          </div>

          {/* Right Interactive Roadmap & Mission Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-stone-200 shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden">
              {/* Top Window Strip with Interactive Role Switcher */}
              <div className="px-5 py-3.5 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-stone-500 uppercase tracking-wider">
                  Interactive Preview
                </span>
                <div className="flex items-center gap-1 bg-[#EAE7DF] p-0.5 rounded-md">
                  {Object.keys(PREVIEW_TRACKS).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreviewKey(key)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                        previewKey === key
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-stone-600 hover:text-slate-900'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-5 sm:p-6 space-y-5">
                {/* Role Header + Readiness */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono text-blue-600 font-semibold uppercase tracking-wider">
                      Target Trajectory
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">{preview.role}</h3>
                    <p className="text-xs text-stone-500 mt-0.5">{preview.pace}</p>
                  </div>

                  <div className="text-right px-3 py-2 rounded-lg bg-[#F8F7F4] border border-stone-200">
                    <div className="text-[10px] font-mono text-stone-500 uppercase">Readiness</div>
                    <div className="text-lg font-bold text-slate-900 tabular-nums">
                      {preview.readiness + (completedCount - 1) * 2}%
                    </div>
                  </div>
                </div>

                {/* Today's Mission Interactive Preview */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-semibold text-slate-900">Today's Mission (try checking a task)</span>
                    <span className="font-mono text-stone-500 tabular-nums">
                      {completedCount} / {preview.tasks.length} done
                    </span>
                  </div>

                  <div className="space-y-2">
                    {preview.tasks.map((t) => {
                      const done = Boolean(checkedPreviewIds[t.id]);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => togglePreviewTask(t.id)}
                          className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                            done
                              ? 'bg-[#F8F7F4] border-stone-200 text-stone-400'
                              : 'bg-white border-stone-200 hover:border-blue-400 text-slate-900'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                done
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'border-stone-300 bg-white'
                              }`}
                            >
                              {done && <Check className="w-3 h-3" />}
                            </span>
                            <span className={`text-xs font-medium truncate ${done ? 'line-through' : ''}`}>
                              {t.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F2F0EB] text-stone-600">
                              {t.type}
                            </span>
                            <span className="text-[11px] font-mono text-stone-500 tabular-nums">
                              {t.mins}m
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Gap Callout Footer */}
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500">
                    Top priority gap: <strong className="text-slate-800">{preview.gap}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => (user ? onNavigate('roadmap') : onOpenAuth('login'))}
                    className="font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                  >
                    <span>Generate yours</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trajectory Pipeline Visualization: Student Profile -> Skill Analysis -> Personalized Roadmap -> Career Growth */}
        <div className="mt-12 lg:mt-16 bg-white rounded-xl border border-stone-200 p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 items-stretch">
            {[
              {
                stage: '01',
                title: 'Student Profile',
                detail: 'Degree, branch, current skill levels & weekly study hours'
              },
              {
                stage: '02',
                title: 'Skill Analysis',
                detail: 'Strong, Developing & Missing gaps scored against role rubrics'
              },
              {
                stage: '03',
                title: 'Personalized Roadmap',
                detail: 'Weekly milestones, daily missions & curated Learning Hub docs'
              },
              {
                stage: '04',
                title: 'Career Growth',
                detail: 'Original portfolio projects, AI Mentor & opportunity discovery'
              }
            ].map((node, idx) => (
              <div
                key={node.stage}
                className="relative p-4 rounded-lg bg-[#FAF9F6] border border-stone-200/90 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-md bg-white border border-stone-200 text-blue-600 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {node.stage}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">{node.title}</span>
                    {idx < 3 && (
                      <ChevronRight className="hidden lg:inline-block w-3.5 h-3.5 text-blue-500 ml-auto" />
                    )}
                  </div>
                  <p className="text-[11px] text-stone-600 mt-1 leading-snug">{node.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — Clean Editorial Rail */}
      <section id="how-it-works" className="border-y border-stone-200 bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-blue-600">
              How Pathora Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
              Four structured steps from uncertainty to daily momentum.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 border border-stone-200 rounded-xl overflow-hidden">
            {[
              {
                num: '01',
                title: 'Map your baseline',
                body: 'Share your degree, current semester, skills with proficiency levels, interests, and realistic weekly hours.'
              },
              {
                num: '02',
                title: 'Discover & commit',
                body: 'Unsure which direction fits? Compare transparent career matches side-by-side and select your target role.'
              },
              {
                num: '03',
                title: 'Inspect your skill gaps',
                body: 'See exactly what is Strong, what needs improvement, and why each missing skill matters on the job.'
              },
              {
                num: '04',
                title: 'Execute Today’s Mission',
                body: 'Follow a week-by-week roadmap and 3 calibrated daily tasks sized to your schedule—never tutorial overload.'
              }
            ].map((step) => (
              <div key={step.num} className="bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-600">{step.num}</span>
                  <h3 className="text-base font-bold text-slate-900 mt-3">{step.title}</h3>
                  <p className="text-sm text-stone-600 mt-2 leading-relaxed">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAREER EXPLORATION SECTION — Interactive Track Inspector */}
      <section id="careers" className="py-16 lg:py-20 bg-[#F8F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-blue-600">
                Career Exploration
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
                Understand what each role actually does before choosing.
              </h2>
            </div>
            <p className="text-sm text-stone-600 max-w-md">
              Select a track to inspect core skills and day-to-day responsibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Track Selector List */}
            <div className="lg:col-span-5 space-y-1.5">
              {CAREER_DIRECTORY.map((c, idx) => {
                const active = idx === selectedCareerIdx;
                return (
                  <button
                    key={c.title}
                    type="button"
                    onClick={() => setSelectedCareerIdx(idx)}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border transition-all flex items-center justify-between ${
                      active
                        ? 'bg-white border-blue-600 shadow-xs text-slate-900'
                        : 'bg-white/60 border-stone-200 hover:bg-white text-stone-700'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{c.title}</div>
                      <div className="text-xs text-stone-500 mt-0.5">{c.level}</div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-stone-400'}`} />
                  </button>
                );
              })}
            </div>

            {/* Right Detail Panel */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-stone-100">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                    Role Specification
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeCareer.title}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-[#F2F0EB] text-slate-800 border border-stone-200">
                  {activeCareer.level}
                </span>
              </div>

              <p className="text-sm text-stone-700 leading-relaxed">{activeCareer.summary}</p>

              <div className="p-4 rounded-lg bg-[#F8F7F4] border border-stone-200">
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1">
                  What you actually do day-to-day
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{activeCareer.dayToDay}</p>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-2">
                  Core Benchmark Skills
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeCareer.skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-stone-200 text-slate-800"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                <span className="text-xs text-stone-500">
                  Want to see how close you are to this role?
                </span>
                <button
                  type="button"
                  onClick={() => (user ? onNavigate('skill-gap') : onOpenAuth('register'))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  <span>Check skill gap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SHOWCASE — Asymmetric Editorial Grid */}
      <section id="features" className="py-16 lg:py-20 bg-white border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-blue-600">
              Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
              Built for clarity, accountability, and real proof of work.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Highlight 1 (7 cols) */}
            <div className="md:col-span-7 p-6 sm:p-7 rounded-xl border border-stone-200 bg-[#FAF9F6] flex flex-col justify-between">
              <div>
                <Zap className="w-5 h-5 text-blue-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Today’s Mission — Daily 3-Task Focus</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed max-w-lg">
                  Instead of staring at a 12-week syllabus wondering where to start, Pathora pulls your next roadmap step, pairs it with a quick concept drill and a practical build, and fits everything strictly inside your daily minutes.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-200/80 flex items-center gap-4 text-xs font-mono text-stone-600">
                <span>Quick Win (~25%)</span>
                <span>•</span>
                <span>Core Challenge (~35%)</span>
                <span>•</span>
                <span>Hands-On Build (~40%)</span>
              </div>
            </div>

            {/* Highlight 2 (5 cols) */}
            <div className="md:col-span-5 p-6 sm:p-7 rounded-xl border border-stone-200 bg-white flex flex-col justify-between">
              <div>
                <Target className="w-5 h-5 text-blue-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Visual Skill Gap Radar</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                  Compare your verified skills directly against role requirements, separating Strong, Developing, and Missing skills with explanations of why each skill matters.
                </p>
              </div>
            </div>

            {/* Highlight 3 (5 cols) */}
            <div className="md:col-span-5 p-6 sm:p-7 rounded-xl border border-stone-200 bg-white flex flex-col justify-between">
              <div>
                <FolderGit2 className="w-5 h-5 text-blue-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Original Portfolio Blueprints</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                  Skip generic tutorial clones. Receive Beginner, Intermediate, and Advanced project specs with real problem statements and step-by-step build plans.
                </p>
              </div>
            </div>

            {/* Highlight 4 (7 cols) */}
            <div className="md:col-span-7 p-6 sm:p-7 rounded-xl border border-stone-200 bg-[#FAF9F6] flex flex-col justify-between">
              <div>
                <MessageSquare className="w-5 h-5 text-blue-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Context-Aware AI Career Mentor</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed max-w-lg">
                  Ask what to learn next, how to prepare for interviews, or how to recover after missing a week. Your mentor reads your actual skill gaps, roadmap tasks, and saved projects.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-stone-200/80 text-xs text-stone-500">
                Supports Google Gemini API on backend + transparent Adaptive Engine offline + Learning Hub resource linking.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 lg:py-20 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Ready to turn career confusion into a clear plan?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Set up your academic profile in under two minutes or explore the pre-seeded student workspace right away.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Create free account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-semibold transition-colors"
            >
              Open Demo Workspace
            </button>
          </div>
        </div>
      </section>

      <Footer onNavigatePath={onNavigatePath} />
    </div>
  );
}
