import React, { useState, useEffect } from 'react';
import {
  FolderGit2,
  Bookmark,
  BookmarkCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

export default function ProjectsPage() {
  const [activeTab, setActiveTab] = useState('recommendations');
  const [selectedTier, setSelectedTier] = useState('All');
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedPlanId, setExpandedPlanId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [recsRes, savedRes, profRes] = await Promise.all([
        api.getProjectRecommendations(),
        api.getSavedProjects(),
        api.getProfile()
      ]);

      if (recsRes?.projects) setRecommendedProjects(recsRes.projects);
      if (savedRes?.projects) setSavedProjects(savedRes.projects);
      if (profRes?.profile) setProfile(profRes.profile);
    } catch (err) {
      setError(err.message || 'Failed to load project blueprints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveProject = async (project) => {
    setSavingId(project.id);
    setError('');
    try {
      await api.saveProject(project);
      const [savedRes, recsRes] = await Promise.all([
        api.getSavedProjects(),
        api.getProjectRecommendations()
      ]);
      if (savedRes?.projects) setSavedProjects(savedRes.projects);
      if (recsRes?.projects) setRecommendedProjects(recsRes.projects);
    } catch (err) {
      setError(err.message || 'Could not save project to portfolio plan.');
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateStatus = async (projectId, newStatus) => {
    try {
      setError('');
      await api.updateProjectStatus(projectId, newStatus);
      const res = await api.getSavedProjects();
      if (res?.projects) setSavedProjects(res.projects);
    } catch (err) {
      setError(err.message || 'Could not update project status.');
    }
  };

  const handleRemoveProject = async (projectId) => {
    try {
      setError('');
      await api.removeSavedProject(projectId);
      const [savedRes, recsRes] = await Promise.all([
        api.getSavedProjects(),
        api.getProjectRecommendations()
      ]);
      if (savedRes?.projects) setSavedProjects(savedRes.projects);
      if (recsRes?.projects) setRecommendedProjects(recsRes.projects);
    } catch (err) {
      setError(err.message || 'Could not remove saved project.');
    }
  };

  const filteredRecs =
    selectedTier === 'All'
      ? recommendedProjects
      : recommendedProjects.filter((p) => p.tier === selectedTier);

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-20 bg-stone-200 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 bg-stone-200 rounded-xl" />
          <div className="h-80 bg-stone-200 rounded-xl" />
          <div className="h-80 bg-stone-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Portfolio Blueprints</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Recommended Projects
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Original, non-generic builds calibrated to {profile?.targetCareer || 'your target career'}.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#EAE7DF] p-1 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('recommendations')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'recommendations'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-stone-600 hover:text-slate-900'
            }`}
          >
            Blueprints ({recommendedProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('portfolio')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'portfolio'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-stone-600 hover:text-slate-900'
            }`}
          >
            Saved Plan ({savedProjects.length})
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* Recommendations Filter Bar */}
      {activeTab === 'recommendations' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500 mr-1">Difficulty:</span>
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                selectedTier === tier
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      )}

      {/* Recommendations Grid */}
      {activeTab === 'recommendations' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {filteredRecs.map((proj) => {
            const isExpanded = expandedPlanId === proj.id;
            const isSaved = proj.isSaved || savedProjects.some((s) => s.id === proj.id);

            return (
              <article
                key={proj.id}
                className="bg-white rounded-xl border border-stone-200 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span
                      className={`px-2 py-0.5 rounded border ${
                        proj.tier === 'Beginner'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : proj.tier === 'Intermediate'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-800 border-stone-300'
                      }`}
                    >
                      {proj.tier}
                    </span>
                    <span className="text-stone-500 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {proj.estimatedDuration}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 leading-snug">{proj.name}</h2>

                  <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs text-stone-700 leading-relaxed">
                    <span className="font-mono text-[10px] uppercase text-stone-500 block mb-0.5">
                      Problem Statement
                    </span>
                    {proj.problemStatement}
                  </div>

                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 block mb-1.5">
                      Tech Stack
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack?.map((t) => (
                        <span
                          key={t}
                          className="text-xs font-medium px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 block mb-1.5">
                      Skills Learned
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {proj.skillsLearned?.map((sk) => (
                        <span
                          key={sk}
                          className="text-[11px] px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-600"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setExpandedPlanId(isExpanded ? null : proj.id)}
                      className="w-full flex items-center justify-between text-xs font-semibold text-blue-600 hover:text-blue-700 py-1"
                    >
                      <span>{isExpanded ? 'Hide implementation steps' : 'View features & build steps'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-4 rounded-lg bg-[#FAF9F6] border border-stone-200 space-y-3 text-xs text-stone-700 animate-fadeIn">
                        <div>
                          <span className="font-mono text-[10px] uppercase text-slate-900 font-semibold block mb-1">
                            Core Features
                          </span>
                          <ul className="space-y-1">
                            {proj.coreFeatures?.map((f, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-blue-600 font-bold">•</span>
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-2 border-t border-stone-200">
                          <span className="font-mono text-[10px] uppercase text-slate-900 font-semibold block mb-1">
                            Implementation Steps
                          </span>
                          <div className="space-y-1.5">
                            {proj.stepByStepPlan?.map((step, idx) => (
                              <p key={idx} className="text-[11px] leading-relaxed">
                                {step}
                              </p>
                            ))}
                          </div>
                        </div>

                        {proj.possibleExtensions && (
                          <div className="pt-2 border-t border-stone-200">
                            <span className="font-mono text-[10px] uppercase text-blue-700 font-semibold block mb-1">
                              Stretch Extensions
                            </span>
                            <ul className="space-y-1 text-stone-600">
                              {proj.possibleExtensions.map((ext, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span className="text-blue-600">+</span>
                                  <span>{ext}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveProject(proj)}
                  disabled={isSaved || savingId === proj.id}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-slate-900 hover:bg-blue-600 text-white'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      <span>Saved to Portfolio Plan</span>
                    </>
                  ) : savingId === proj.id ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Save to Portfolio Plan</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Saved Portfolio Plan Tab */}
      {activeTab === 'portfolio' && (
        <div>
          {savedProjects.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-stone-200 space-y-3">
              <FolderGit2 className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">Your portfolio plan is empty</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Save one Beginner or Intermediate blueprint from the Recommendations tab to track build progress here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('recommendations')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold"
              >
                Browse Blueprints
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProjects.map((p) => (
                <article
                  key={p.id || p._id}
                  className="bg-white rounded-xl border border-stone-200 p-6 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200">
                        {p.tier}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveProject(p.id || p._id)}
                        aria-label="Remove project"
                        className="text-stone-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="font-bold text-base text-slate-900">{p.name}</h3>
                    <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {p.problemStatement}
                    </p>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {p.techStack?.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] font-mono bg-[#F8F7F4] border border-stone-200 text-stone-700 px-2 py-0.5 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100">
                    <span className="text-[10px] font-mono uppercase text-stone-500 block mb-2">
                      Build Status
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['Planned', 'In-Progress', 'Completed'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleUpdateStatus(p.id || p._id, st)}
                          className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
                            p.status === st
                              ? st === 'Completed'
                                ? 'bg-emerald-600 text-white'
                                : st === 'In-Progress'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-900 text-white'
                              : 'bg-[#F2F0EB] text-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
      <AiDisclaimerNote contextLabel="Portfolio project blueprints" />
    </div>
  );
}
