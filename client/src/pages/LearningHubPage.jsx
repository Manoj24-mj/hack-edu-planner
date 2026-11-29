import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  MapPin,
  Plus,
  Youtube,
  Github,
  Globe,
  Briefcase,
  Sparkles,
  Clock,
  Star,
  Trash2,
  SlidersHorizontal
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

const TABS = [
  { id: 'recommended', label: 'Resources & Catalog', icon: BookOpen },
  { id: 'research', label: 'AI Research', icon: Sparkles },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
  { id: 'github', label: 'GitHub Repos', icon: Github },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'saved', label: 'Saved Library', icon: Bookmark }
];

const RESEARCH_SUGGESTIONS = [
  'What is the best way to learn React?',
  'Find free AI/ML courses and tutorials',
  'What skills are required for a Full Stack internship?',
  'Find official documentation for PostgreSQL & indexing'
];

export default function LearningHubPage() {
  const [activeTab, setActiveTab] = useState('recommended');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Feed state
  const [feed, setFeed] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [platform, setPlatform] = useState('All');

  // Sub-feature states
  const [ytQuery, setYtQuery] = useState('');
  const [ytData, setYtData] = useState(null);
  const [ytLoading, setYtLoading] = useState(false);

  const [ghQuery, setGhQuery] = useState('');
  const [ghDifficulty, setGhDifficulty] = useState('All');
  const [ghData, setGhData] = useState(null);
  const [ghLoading, setGhLoading] = useState(false);

  const [researchQuery, setResearchQuery] = useState('');
  const [researchData, setResearchData] = useState(null);
  const [researchLoading, setResearchLoading] = useState(false);

  const [oppFilters, setOppFilters] = useState({
    career: '',
    skill: '',
    location: '',
    workMode: 'All',
    type: 'All',
    experienceLevel: 'All'
  });
  const [oppData, setOppData] = useState(null);
  const [oppLoading, setOppLoading] = useState(false);

  const [busyId, setBusyId] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadFeed = async (overrides = {}) => {
    try {
      setError('');
      const res = await api.getLearningHubFeed({
        q: overrides.q ?? query,
        category: overrides.category ?? category,
        difficulty: overrides.difficulty ?? difficulty,
        platform: overrides.platform ?? platform
      });
      setFeed(res);
      if (!oppFilters.career && res?.targetCareer) {
        setOppFilters((prev) => ({ ...prev, career: res.targetCareer }));
      }
    } catch (err) {
      setError(err.message || 'Failed to load Learning Hub resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  useEffect(() => {
    if (activeTab === 'youtube' && !ytData) {
      runYouTubeSearch();
    } else if (activeTab === 'github' && !ghData) {
      runGitHubSearch();
    } else if (activeTab === 'opportunities' && !oppData) {
      runOpportunitySearch();
    }
  }, [activeTab]);

  const runYouTubeSearch = async (e) => {
    if (e) e.preventDefault();
    setYtLoading(true);
    setError('');
    try {
      const res = await api.searchYouTube({
        q: ytQuery || feed?.missingSkills?.[0] || feed?.targetCareer || 'Full Stack Developer'
      });
      setYtData(res);
    } catch (err) {
      setError(err.message || 'YouTube lookup failed.');
    } finally {
      setYtLoading(false);
    }
  };

  const runGitHubSearch = async (e) => {
    if (e) e.preventDefault();
    setGhLoading(true);
    setError('');
    try {
      const res = await api.searchGitHub({
        q: ghQuery || feed?.missingSkills?.[0] || feed?.targetCareer || 'Full Stack Developer',
        difficulty: ghDifficulty
      });
      setGhData(res);
    } catch (err) {
      setError(err.message || 'GitHub repository search failed.');
    } finally {
      setGhLoading(false);
    }
  };

  const runResearch = async (overrideQ) => {
    const qText = (overrideQ ?? researchQuery).trim();
    if (!qText) return;
    if (overrideQ) setResearchQuery(overrideQ);
    setResearchLoading(true);
    setError('');
    try {
      const res = await api.researchLearningTopic(qText);
      setResearchData(res);
    } catch (err) {
      setError(err.message || 'Research query failed.');
    } finally {
      setResearchLoading(false);
    }
  };

  const runOpportunitySearch = async (e) => {
    if (e) e.preventDefault();
    setOppLoading(true);
    setError('');
    try {
      const res = await api.findOpportunities({
        ...oppFilters,
        career: oppFilters.career || feed?.targetCareer || 'Software Engineer'
      });
      setOppData(res);
    } catch (err) {
      setError(err.message || 'Could not load opportunities.');
    } finally {
      setOppLoading(false);
    }
  };

  const handleSaveResource = async (resItem) => {
    setBusyId(resItem.id);
    setError('');
    try {
      await api.saveLearningResource(resItem);
      await loadFeed();
      notify(`Saved "${resItem.title}" to Learning Hub.`);
    } catch (err) {
      setError(err.message || 'Failed to save resource.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleCompleted = async (resourceId) => {
    setBusyId(resourceId);
    setError('');
    try {
      await api.toggleLearningResourceCompleted(resourceId);
      await loadFeed();
    } catch (err) {
      setError(err.message || 'Failed to update completion status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveSaved = async (resourceId) => {
    setBusyId(resourceId);
    setError('');
    try {
      await api.removeSavedLearningResource(resourceId);
      await loadFeed();
      notify('Removed from Saved Library.');
    } catch (err) {
      setError(err.message || 'Could not remove saved resource.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAddToRoadmap = async (resItem) => {
    setBusyId(resItem.id);
    setError('');
    try {
      const result = await api.addLearningResourceToRoadmap(resItem);
      await loadFeed();
      notify(result?.message || 'Added to Week 1 of your active Roadmap.');
    } catch (err) {
      setError(err.message || 'Could not add resource to roadmap.');
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenResource = async (resItem) => {
    try {
      await api.recordResourceView(resItem);
      loadFeed();
    } catch {}
  };

  const savedResources = feed?.savedResources || [];
  const recentResources = feed?.recentResources || [];
  const savedIds = new Set(savedResources.map((s) => s.id));
  const completedSavedCount = savedResources.filter((s) => s.completed).length;

  const renderResourceCard = (item, opts = {}) => {
    const isSaved = savedIds.has(item.id) || Boolean(item.isSaved);
    const savedObj = savedResources.find((s) => s.id === item.id);
    const isDone = Boolean(savedObj?.completed ?? item.completed);
    const onRoadmap = Boolean(savedObj?.addedToRoadmap ?? item.addedToRoadmap);

    return (
      <article
        key={item.id}
        className={`bg-white rounded-xl border p-5 flex flex-col justify-between transition-all ${
          isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-stone-200 hover:border-stone-300'
        }`}
      >
        <div className="space-y-3">
          {item.thumbnailUrl && (
            <div className="rounded-lg overflow-hidden border border-stone-200 bg-stone-100 aspect-video">
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}

          {/* Metadata chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-stone-200 text-slate-800 font-semibold">
                {item.platform}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80">
                {item.difficultyLabel || item.difficulty}
              </span>
              {item.pricingType && (
                <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                  {item.pricingType}
                </span>
              )}
            </div>

            {item.stars !== undefined && item.stars !== null && (
              <span className="inline-flex items-center gap-1 text-stone-600 tabular-nums">
                <Star className="w-3 h-3 text-amber-500" />
                {Number(item.stars).toLocaleString()}
              </span>
            )}
          </div>

          <div>
            <h3 className={`text-base font-bold leading-snug ${isDone ? 'line-through text-stone-500' : 'text-slate-900'}`}>
              {item.title}
            </h3>
            {item.channelTitle && (
              <p className="text-[11px] font-mono text-stone-500 mt-0.5">Channel: {item.channelTitle}</p>
            )}
            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed line-clamp-3">
              {item.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {item.skill && (
              <span className="px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 font-medium">
                {item.skill}
              </span>
            )}
            {item.estimatedTime && (
              <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-500 inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {item.estimatedTime}
              </span>
            )}
            {item.topics?.slice(0, 3).map((t) => (
              <span key={t} className="px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-500 font-mono text-[10px]">
                #{t}
              </span>
            ))}
          </div>

          {item.whyRecommended && (
            <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-[11px] text-slate-700 leading-relaxed">
              <span className="font-mono text-[10px] uppercase text-blue-600 font-semibold block">
                Why Recommended
              </span>
              {item.whyRecommended}
            </div>
          )}

          {item.portfolioUse && (
            <p className="text-[11px] text-stone-600 italic">
              Portfolio angle: {item.portfolioUse}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleOpenResource(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
          >
            <span>Open</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          {!isSaved ? (
            <button
              type="button"
              onClick={() => handleSaveResource(item)}
              disabled={busyId === item.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-stone-50 border border-stone-200 text-slate-800 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleToggleCompleted(item.id)}
              disabled={busyId === item.id}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                isDone
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-stone-200 text-slate-800 hover:border-emerald-500'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isDone ? 'Completed' : 'Mark Done'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleAddToRoadmap(item)}
            disabled={busyId === item.id || onRoadmap}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              onRoadmap
                ? 'bg-blue-50 border-blue-200 text-blue-700 cursor-default'
                : 'bg-[#FAF9F6] hover:bg-stone-100 border-stone-200 text-stone-700'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{onRoadmap ? 'In Roadmap' : 'Add to Roadmap'}</span>
          </button>

          {opts.allowDelete && (
            <button
              type="button"
              onClick={() => handleRemoveSaved(item.id)}
              aria-label={`Remove ${item.title}`}
              className="ml-auto p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </article>
    );
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-20 bg-stone-200 rounded-xl" />
        <div className="h-12 bg-stone-200 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="h-72 bg-stone-200 rounded-xl" />
          <div className="h-72 bg-stone-200 rounded-xl" />
          <div className="h-72 bg-stone-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg animate-fadeIn">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 type-meta">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Connected Ecosystem</span>
          </div>
          <h1 className="type-h1 text-slate-900 mt-1">Learning Hub &amp; Resource Discovery</h1>
          <p className="type-body-sm text-stone-600 mt-1">
            Official documentation, GitHub project repositories, video tutorials, AI-organized research, and external opportunities personalized for{' '}
            <strong className="text-slate-900">{feed?.targetCareer || 'your track'}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-stone-200 text-xs shrink-0">
          <div>
            <span className="text-stone-500">Saved:</span>{' '}
            <strong className="text-slate-900 tabular-nums">{savedResources.length}</strong>
          </div>
          <span className="text-stone-300">|</span>
          <div>
            <span className="text-stone-500">Completed:</span>{' '}
            <strong className="text-emerald-700 tabular-nums">{completedSavedCount}</strong>
          </div>
        </div>
      </div>

      {/* Top Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-blue-400' : 'text-stone-400'}`} />
              <span>
                {t.label}
                {t.id === 'saved' ? ` (${savedResources.length})` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* TAB 1: RECOMMENDED & MULTI-CATEGORY CATALOG */}
      {activeTab === 'recommended' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Search & Filters Bar */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadFeed();
              }}
              className="flex flex-col md:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search skills, frameworks, official docs, or interview guides..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  loadFeed({ difficulty: e.target.value });
                }}
                aria-label="Filter by difficulty"
                className="px-3 py-2 text-xs font-medium bg-white border border-stone-200 rounded-lg"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select
                value={platform}
                onChange={(e) => {
                  setPlatform(e.target.value);
                  loadFeed({ platform: e.target.value });
                }}
                aria-label="Filter by platform"
                className="px-3 py-2 text-xs font-medium bg-white border border-stone-200 rounded-lg"
              >
                <option value="All">All Platforms</option>
                <option value="Official Documentation">Official Docs</option>
                <option value="Online Course">Online Courses</option>
                <option value="Coding Practice">Coding Practice</option>
                <option value="GitHub">GitHub Repositories</option>
                <option value="Interview Preparation">Interview Prep</option>
                <option value="Certification">Certifications</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
              >
                Filter
              </button>
            </form>

            {/* 10 Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {['All', ...(feed?.categories || [])].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    loadFeed({ category: cat });
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    category === cat
                      ? 'bg-blue-50 border-blue-600 text-blue-700 font-semibold'
                      : 'bg-[#FAF9F6] border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Recently Viewed Strip */}
          {recentResources.length > 0 && (
            <div className="bg-white rounded-xl border border-stone-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="type-meta text-stone-400 mr-1">Recently Viewed:</span>
              {recentResources.slice(0, 4).map((r) => (
                <a
                  key={r.id}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-[#FAF9F6] border border-stone-200 hover:border-blue-400 text-slate-800 truncate max-w-[220px]"
                >
                  {r.title}
                </a>
              ))}
            </div>
          )}

          {/* Grid */}
          {(feed?.resources || []).length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200 p-8 text-center text-sm text-stone-500">
              No resources matched your filter criteria. Reset category or difficulty filters to inspect all curated items.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(feed?.resources || []).map((item) => renderResourceCard(item))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI RESOURCE RESEARCH */}
      {activeTab === 'research' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
            <div>
              <h2 className="type-h3 text-slate-900">AI-Powered Topic &amp; Resource Research</h2>
              <p className="text-xs text-stone-600 mt-1">
                Ask how to learn a technology, compare official materials, or discover internship prerequisites. Source facts and AI explanations remain clearly separated.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runResearch();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={researchQuery}
                onChange={(e) => setResearchQuery(e.target.value)}
                placeholder="e.g. What is the best way to learn PostgreSQL and indexing?"
                className="flex-1 px-4 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={researchLoading || !researchQuery.trim()}
                className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {researchLoading ? 'Researching...' : 'Research Topic'}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {RESEARCH_SUGGESTIONS.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => runResearch(sq)}
                  className="text-xs px-2.5 py-1 rounded-md bg-[#FAF9F6] hover:bg-stone-100 border border-stone-200 text-stone-700"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>

          {researchData && (
            <div className="space-y-5">
              <div className="px-4 py-2.5 rounded-lg bg-[#F2F0EB] border border-stone-200 text-xs text-stone-700">
                <strong className="text-slate-900">Search Provider Status:</strong> {researchData.searchNotice}
              </div>

              <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="type-meta text-blue-600">AI Study Explanation</span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#FAF9F6] border border-stone-200 text-stone-500">
                    {researchData.aiExplanationIsLive ? 'Gemini 2.0 Live' : 'Adaptive Engine Explanation'}
                  </span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {researchData.aiExplanation}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Retrieved Sources ({(researchData.sources || []).length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...(researchData.sources || []), ...(researchData.directSearchPortals || [])].map((s) =>
                    renderResourceCard(s)
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: YOUTUBE DISCOVERY */}
      {activeTab === 'youtube' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <form onSubmit={runYouTubeSearch} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={ytQuery}
                onChange={(e) => setYtQuery(e.target.value)}
                placeholder={`Search tutorials (default: ${feed?.missingSkills?.[0] || feed?.targetCareer || 'React'})`}
                className="flex-1 px-4 py-2 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={ytLoading}
                className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold"
              >
                {ytLoading ? 'Searching...' : 'Search Tutorials'}
              </button>
            </form>
            {ytData && (
              <p className="text-xs text-stone-600">
                <strong>Provider Mode:</strong> {ytData.notice}
              </p>
            )}
          </div>

          {ytLoading ? (
            <div className="h-48 bg-stone-200 rounded-xl animate-pulse" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(ytData?.items || []).map((item) => renderResourceCard(item))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: GITHUB PROJECT DISCOVERY */}
      {activeTab === 'github' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <form onSubmit={runGitHubSearch} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={ghQuery}
                onChange={(e) => setGhQuery(e.target.value)}
                placeholder={`Search open-source repos (default: ${feed?.missingSkills?.[0] || feed?.targetCareer || 'Full Stack'})`}
                className="flex-1 px-4 py-2 text-sm bg-[#FAF9F6] border border-stone-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              />
              <select
                value={ghDifficulty}
                onChange={(e) => setGhDifficulty(e.target.value)}
                aria-label="Estimated difficulty filter"
                className="px-3 py-2 text-xs font-medium bg-white border border-stone-200 rounded-lg"
              >
                <option value="All">All Tiers</option>
                <option value="Beginner">Beginner Estimate</option>
                <option value="Intermediate">Intermediate Estimate</option>
                <option value="Advanced">Advanced Estimate</option>
              </select>
              <button
                type="submit"
                disabled={ghLoading}
                className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold"
              >
                {ghLoading ? 'Fetching API...' : 'Search GitHub'}
              </button>
            </form>
            {ghData && (
              <p className="text-xs text-stone-600">
                <strong>GitHub API Status:</strong> {ghData.notice}
              </p>
            )}
          </div>

          {ghLoading ? (
            <div className="h-48 bg-stone-200 rounded-xl animate-pulse" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(ghData?.items || []).map((item) => renderResourceCard(item))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: OPPORTUNITY FINDER */}
      {activeTab === 'opportunities' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <form onSubmit={runOpportunitySearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <input
                type="text"
                value={oppFilters.career}
                onChange={(e) => setOppFilters({ ...oppFilters, career: e.target.value })}
                placeholder="Career / Role"
                className="px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-lg"
              />
              <input
                type="text"
                value={oppFilters.skill}
                onChange={(e) => setOppFilters({ ...oppFilters, skill: e.target.value })}
                placeholder="Skill tag (e.g. React)"
                className="px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-lg"
              />
              <input
                type="text"
                value={oppFilters.location}
                onChange={(e) => setOppFilters({ ...oppFilters, location: e.target.value })}
                placeholder="Location (e.g. India)"
                className="px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-lg"
              />
              <select
                value={oppFilters.type}
                onChange={(e) => setOppFilters({ ...oppFilters, type: e.target.value })}
                className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg"
              >
                <option value="All">All Types</option>
                <option value="Internship">Internships</option>
                <option value="Job">Full-Time / Remote</option>
                <option value="Hackathon">Hackathons</option>
                <option value="Scholarship">Scholarships</option>
              </select>
              <select
                value={oppFilters.workMode}
                onChange={(e) => setOppFilters({ ...oppFilters, workMode: e.target.value })}
                className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg"
              >
                <option value="All">Remote &amp; On-site</option>
                <option value="Remote">Remote Only</option>
                <option value="On-site">On-site Portals</option>
              </select>
              <button
                type="submit"
                disabled={oppLoading}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold"
              >
                {oppLoading ? 'Searching...' : 'Find Opportunities'}
              </button>
            </form>
            {oppData && (
              <p className="text-xs text-stone-600">
                <strong>Transparency Disclosure:</strong> {oppData.notice}
              </p>
            )}
          </div>

          {oppLoading ? (
            <div className="h-48 bg-stone-200 rounded-xl animate-pulse" />
          ) : (
            <div className="space-y-6">
              {oppData?.liveListings?.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    Live Remote Roles ({oppData.liveListings.length} via Remotive Public API)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {oppData.liveListings.map((job) => (
                      <div key={job.id} className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {job.sourceLabel}
                            </span>
                            <span className="text-stone-500">{job.publishedAt}</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                          <p className="text-xs text-stone-600">
                            {job.organization} • <MapPin className="w-3 h-3 inline text-stone-400" /> {job.location}
                          </p>
                        </div>
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold"
                        >
                          <span>View Listing</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Verified External Opportunity Portals (Parameterized Search Links)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(oppData?.externalPortals || []).map((p) => (
                    <div key={p.id} className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <span className="inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FAF9F6] border border-stone-200 text-stone-600">
                          {p.opportunityType}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                        <p className="text-xs text-stone-500">
                          {p.organization} • {p.workMode} • {p.location}
                        </p>
                      </div>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:border-blue-500 text-slate-800 text-xs font-semibold"
                      >
                        <span>Open Portal Search</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: SAVED LIBRARY */}
      {activeTab === 'saved' && (
        <div className="space-y-5 animate-fadeIn">
          {savedResources.length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200 p-10 text-center space-y-3">
              <Bookmark className="w-7 h-7 text-stone-400 mx-auto" />
              <h2 className="text-base font-bold text-slate-900">No saved resources yet</h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Save official docs, tutorials, or GitHub repositories from Resources, YouTube, GitHub, or AI Mentor to track completion or add them straight to your Roadmap.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('recommended')}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                Browse Resources
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedResources.map((item) => renderResourceCard(item, { allowDelete: true }))}
            </div>
          )}
        </div>
      )}

      <AiDisclaimerNote contextLabel="Learning Hub recommendations, difficulty estimates, and AI research" />
    </div>
  );
}
