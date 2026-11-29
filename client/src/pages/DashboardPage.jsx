import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  FolderGit2,
  Map,
  RefreshCw,
  SlidersHorizontal,
  Target,
  Zap,
  ChevronRight
} from 'lucide-react';
import { api } from '../api.js';

function ReadinessRing({ score = 0 }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#E6E4DD"
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#2563EB"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-base font-bold text-slate-900 tabular-nums">{score}%</span>
    </div>
  );
}

export default function DashboardPage({ user, onNavigate, onOpenOnboarding, refreshKey = 0 }) {
  const [profileData, setProfileData] = useState(null);
  const [mission, setMission] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [progressSummary, setProgressSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regeneratingMission, setRegeneratingMission] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const prof = await api.getProfile();
      setProfileData(prof);

      const p = prof?.profile;
      const completedOnboarding = Boolean(p && (p.targetCareer || p.isCareerUnsure));
      if (!completedOnboarding) {
        setMission(null);
        setRoadmap(null);
        setSkillGap(null);
        setProgressSummary(null);
        setRecommendedProjects([]);
        return;
      }

      const [msnRes, rdmpRes, prgRes, projRes] = await Promise.allSettled([
        api.getTodayMission(),
        api.getRoadmap(),
        api.getProgressSummary(),
        api.getProjectRecommendations()
      ]);

      setMission(msnRes.status === 'fulfilled' && msnRes.value?.mission ? msnRes.value.mission : null);
      setRoadmap(rdmpRes.status === 'fulfilled' && rdmpRes.value?.roadmap ? rdmpRes.value.roadmap : null);
      setProgressSummary(prgRes.status === 'fulfilled' && prgRes.value ? prgRes.value : null);
      setRecommendedProjects(
        projRes.status === 'fulfilled' && projRes.value?.projects ? projRes.value.projects.slice(0, 2) : []
      );

      if (p?.targetCareer && !p.isCareerUnsure && p.targetCareer !== "I'm not sure yet") {
        const gapRes = await api.getSkillGap(p.targetCareer, p.skills || []);
        setSkillGap(gapRes || null);
      } else {
        setSkillGap(null);
      }
    } catch (err) {
      setError(err.message || 'Unable to load dashboard workspace. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [refreshKey]);

  const handleToggleMissionTask = async (taskId) => {
    try {
      setError('');
      const res = await api.toggleMissionTask(taskId);
      if (res?.mission) {
        setMission(res.mission);
        const prg = await api.getProgressSummary();
        setProgressSummary(prg);
      }
    } catch (err) {
      setError(err.message || 'Failed to update mission task.');
    }
  };

  const handleToggleRoadmapTask = async (taskId) => {
    try {
      setError('');
      const res = await api.toggleRoadmapTask(taskId);
      if (res?.roadmap) {
        setRoadmap(res.roadmap);
        const prg = await api.getProgressSummary();
        setProgressSummary(prg);
      }
    } catch (err) {
      setError(err.message || 'Failed to update roadmap task.');
    }
  };

  const handleRegenerateMission = async () => {
    setRegeneratingMission(true);
    setError('');
    try {
      const res = await api.generateTodayMission(profileData?.profile?.dailyHours || 2);
      if (res?.mission) setMission(res.mission);
    } catch (err) {
      setError(err.message || 'Unable to regenerate daily mission right now.');
    } finally {
      setRegeneratingMission(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-16 bg-stone-200 rounded-xl w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-64 bg-stone-200 rounded-xl" />
            <div className="h-48 bg-stone-200 rounded-xl" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-36 bg-stone-200 rounded-xl" />
            <div className="h-40 bg-stone-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const profile = profileData?.profile;
  const hasOnboarding = Boolean(profile && (profile.targetCareer || profile.isCareerUnsure));

  // First-time user empty state
  if (!hasOnboarding) {
    return (
      <div className="p-6 md:p-10 max-w-3xl mx-auto">
        <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-12 text-center space-y-5">
          <div className="w-12 h-12 rounded-lg bg-[#F2F0EB] border border-stone-200 text-blue-600 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-blue-600 font-semibold">
              Setup Required
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome to Pathora, {user?.name || 'Explorer'}
            </h1>
            <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
              Your workspace starts completely honest with zero fabricated progress. Complete our 5-step onboarding to calibrate your skill gaps and generate your personal roadmap.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              <span>Complete Onboarding</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('discovery')}
              className="px-5 py-2.5 rounded-lg bg-white hover:bg-stone-50 border border-stone-200 text-slate-700 text-sm font-semibold transition-colors"
            >
              Browse Career Discovery
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isUnsure = Boolean(profile.isCareerUnsure || profile.targetCareer === "I'm not sure yet");
  const readinessScore = profileData?.readinessScore || 0;
  const currentStreak = progressSummary?.currentStreak || 0;
  const hoursLogged = progressSummary?.totalHoursLogged || 0;
  const completedTasks = roadmap?.completedTasksCount || 0;
  const totalTasks = roadmap?.totalTasksCount || 0;
  const roadmapProgress = roadmap?.progressPercent || 0;

  // Next 2 pending roadmap tasks
  const nextPendingTasks = [];
  if (roadmap?.phases) {
    for (const ph of roadmap.phases) {
      for (const wk of ph.weeks || []) {
        for (const t of wk.tasks || []) {
          if (!t.completed && nextPendingTasks.length < 2) {
            nextPendingTasks.push({ ...t, week: wk.weekNumber, topic: wk.topic });
          }
        }
      }
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Editorial Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-stone-500">
            {profile.degree} • {profile.branch} • {profile.semester}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Welcome back, {user?.name || 'Student'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-xs flex items-center gap-2">
            <span className="text-stone-500">Target:</span>
            <span className="font-semibold text-slate-900">
              {isUnsure ? 'Undecided — Exploring' : profile.targetCareer}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Inline Error Feedback Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={loadDashboard} className="font-semibold underline shrink-0">
            Retry
          </button>
        </div>
      )}

      {/* Career Discovery Prompt Banner if User Selected "I'm not sure yet" */}
      {isUnsure && (
        <div className="p-5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-blue-900">Still deciding on a target career?</div>
            <p className="text-xs text-blue-800/80 mt-0.5">
              Review your personalized career recommendations and lock in a goal to unlock tailored skill benchmarks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discovery')}
            className="shrink-0 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>Open Career Discovery</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* UNIFIED EDITORIAL COMMAND BAR (Hierarchy without Card Fragmentation) */}
      <section className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
          {/* Readiness & Career Focus (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex items-center gap-5">
            <ReadinessRing score={readinessScore} />
            <div className="min-w-0 space-y-1">
              <div className="type-meta text-stone-500">Career Readiness</div>
              <div className="text-base font-bold text-slate-900 truncate">
                {isUnsure ? 'Select a target role' : profile.targetCareer}
              </div>
              <p className="text-xs text-stone-500 leading-snug">
                Computed directly from your verified skill alignment against role expectations.
              </p>
            </div>
          </div>

          {/* 4 Verified Telemetry Metrics Inline (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-stone-200 bg-[#FAF9F6]">
            <div className="p-4 sm:p-5 flex flex-col justify-center">
              <span className="type-meta text-stone-500">Streak</span>
              <span className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
              </span>
              <span className="text-[11px] text-stone-400 mt-0.5">Verified active</span>
            </div>
            <div className="p-4 sm:p-5 flex flex-col justify-center">
              <span className="type-meta text-stone-500">Logged</span>
              <span className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {hoursLogged}h
              </span>
              <span className="text-[11px] text-stone-400 mt-0.5">Goal {profile.weeklyHours || 10}h/wk</span>
            </div>
            <div className="p-4 sm:p-5 flex flex-col justify-center">
              <span className="type-meta text-stone-500">Tasks Done</span>
              <span className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {completedTasks} / {totalTasks}
              </span>
              <span className="text-[11px] text-stone-400 mt-0.5">{roadmapProgress}% roadmap</span>
            </div>
            <div className="p-4 sm:p-5 flex flex-col justify-center">
              <span className="type-meta text-stone-500">Saved Projects</span>
              <span className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                {progressSummary?.projects?.total || 0}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('learning-hub')}
                className="text-left text-[11px] font-semibold text-blue-600 hover:text-blue-700 mt-0.5"
              >
                Open Learning Hub →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC 8-COL + 4-COL WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 Cols): Execution & Curriculum */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. TODAY'S MISSION */}
          <section className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">Today’s Mission</h2>
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {profile.dailyHours || 2}h Capacity
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">
                    Focus: {mission?.focusArea || profile.targetCareer}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRegenerateMission}
                  disabled={regeneratingMission}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regeneratingMission ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('mission')}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>Focus view</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-stone-100">
              {mission?.tasks?.length > 0 ? (
                mission.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleMissionTask(task.id)}
                    className={`px-6 py-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                      task.completed ? 'bg-[#FAF9F6]' : 'hover:bg-stone-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        aria-label={`Mark ${task.task} complete`}
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-stone-300 bg-white hover:border-blue-500'
                        }`}
                      >
                        {task.completed && <Check className="w-3 h-3" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold ${
                            task.completed ? 'line-through text-stone-400' : 'text-slate-900'
                          }`}
                        >
                          {task.task}
                        </p>
                        <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                          {task.whyRecommended}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-mono text-stone-600 bg-[#F2F0EB] px-2 py-0.5 rounded tabular-nums">
                        {task.estimatedDuration}m
                      </span>
                      <span className="hidden sm:inline-block text-[10px] font-mono uppercase text-stone-500 border border-stone-200 px-2 py-0.5 rounded">
                        {task.difficulty}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-stone-500">
                  No mission loaded yet. Click Regenerate to build today’s 3 tasks.
                </div>
              )}
            </div>
          </section>

          {/* 2. ACTIVE ROADMAP HORIZON */}
          <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Map className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Roadmap Progress</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                <span>Open full roadmap</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {roadmap ? (
              <>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-stone-600">{roadmap.title}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {roadmapProgress}% ({completedTasks}/{totalTasks} tasks)
                    </span>
                  </div>
                  <div className="w-full bg-[#F2F0EB] rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${roadmapProgress}%` }}
                    />
                  </div>
                </div>

                {progressSummary?.nextMilestone && (
                  <div className="p-3.5 rounded-lg bg-[#F8F7F4] border border-stone-200 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block">
                        Upcoming Milestone • Week {progressSummary.nextMilestone.week}
                      </span>
                      <p className="text-xs font-semibold text-slate-900 mt-0.5">
                        {progressSummary.nextMilestone.milestone}
                      </p>
                    </div>
                  </div>
                )}

                {nextPendingTasks.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 block">
                      Up next in curriculum
                    </span>
                    {nextPendingTasks.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => handleToggleRoadmapTask(t.id)}
                        className="p-3 rounded-lg border border-stone-200 hover:border-blue-400 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-4 h-4 rounded border border-stone-300 bg-white shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">{t.title}</p>
                            <p className="text-[11px] text-stone-500 truncate">
                              Week {t.week}: {t.topic}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-stone-500 shrink-0 tabular-nums">
                          {t.estimatedMinutes}m
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="p-6 text-center rounded-lg bg-[#F8F7F4] border border-dashed border-stone-300">
                <p className="text-xs text-stone-600">No roadmap generated yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="mt-3 px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  Generate Roadmap
                </button>
              </div>
            )}
          </section>

          {/* 3. DYNAMIC RECOMMENDED PROJECTS (Tailored to user's actual target career) */}
          <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Recommended Projects for {isUnsure ? 'Your Track' : profile.targetCareer}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                <span>All blueprints</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-lg bg-[#FAF9F6] border border-stone-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                      <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-slate-700">
                        {proj.tier}
                      </span>
                      <span className="text-stone-500">{proj.estimatedDuration}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{proj.name}</h3>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                      {proj.problemStatement}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {proj.techStack?.slice(0, 3).map((t) => (
                        <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-700">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('projects')}
                    className="mt-4 text-xs font-semibold text-blue-600 hover:text-blue-700 text-left"
                  >
                    View implementation steps →
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (4 Cols): Priority Gaps & Verified Activity */}
        <div className="lg:col-span-4 space-y-6">

          {/* Priority Skill Gaps */}
          <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Priority Skill Gaps</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('skill-gap')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Full audit
              </button>
            </div>

            {skillGap ? (
              <div className="space-y-2.5">
                {[...(skillGap.missingSkills || []).slice(0, 2), ...(skillGap.developingSkills || []).slice(0, 2)]
                  .slice(0, 3)
                  .map((sk, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">{sk.name}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                            sk.status === 'Missing'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {sk.status === 'Missing' ? 'Missing' : 'Improve'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">
                        {sk.whyItMatters || sk.recommendation}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">
                Select a target career to diagnose your missing and developing skills.
              </p>
            )}
          </section>

          {/* Real Activity Log */}
          <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-stone-500" />
                <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Telemetry
              </button>
            </div>

            {progressSummary?.recentActivity?.length > 0 ? (
              <div className="space-y-2.5">
                {progressSummary.recentActivity.slice(0, 4).map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-slate-800 font-medium leading-snug">{act.title}</p>
                      <span className="text-[10px] font-mono text-stone-400">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {act.minutes > 0 ? ` • ${act.minutes}m` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500 py-2">
                No completed tasks logged yet. Check off a task in Today’s Mission to start your log.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
