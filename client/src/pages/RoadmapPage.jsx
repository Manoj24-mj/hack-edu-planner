import React, { useState, useEffect } from 'react';
import {
  Map,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

export default function RoadmapPage({ onNavigate, onProfileUpdated }) {
  const [roadmap, setRoadmap] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [weeklyHours, setWeeklyHours] = useState(12);
  const [timeline, setTimeline] = useState('3 months');
  const [expandedPhases, setExpandedPhases] = useState({ 1: true });

  const loadRoadmap = async () => {
    try {
      setLoading(true);
      setError('');
      const [rdmpRes, profRes] = await Promise.all([
        api.getRoadmap(),
        api.getProfile()
      ]);

      setRoadmap(rdmpRes?.roadmap || null);
      if (rdmpRes?.roadmap) {
        setExpandedPhases({ 1: true });
      }
      if (profRes?.profile) {
        setProfile(profRes.profile);
        setWeeklyHours(profRes.profile.weeklyHours || 12);
        setTimeline(profRes.profile.targetTimeline || '3 months');
      }
    } catch (err) {
      setError(err.message || 'Failed to load roadmap data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      setError('');
      const res = await api.toggleRoadmapTask(taskId);
      if (res?.roadmap) {
        setRoadmap(res.roadmap);
      }
    } catch (err) {
      setError(err.message || 'Failed to update task completion.');
    }
  };

  const handleRegenerateRoadmap = async (customHours, customTimeline) => {
    setRegenerating(true);
    setError('');
    try {
      const nextHours = customHours || weeklyHours;
      const nextTimeline = customTimeline || timeline;
      const effectiveCareer =
        profile?.targetCareer && !profile?.isCareerUnsure && profile.targetCareer !== "I'm not sure yet"
          ? profile.targetCareer
          : 'Full Stack Developer';

      const res = await api.generateRoadmap({
        targetCareer: effectiveCareer,
        weeklyHours: nextHours,
        desiredTimeline: nextTimeline,
        experienceLevel: profile?.experienceLevel || 'Beginner'
      });
      if (res?.roadmap) {
        setRoadmap(res.roadmap);
        setExpandedPhases({ 1: true });
        setShowAdjustModal(false);
        const nextProfile = {
          ...(profile || {}),
          weeklyHours: nextHours,
          targetTimeline: nextTimeline,
          targetCareer: effectiveCareer,
          isCareerUnsure: false
        };
        setProfile(nextProfile);
        if (onProfileUpdated) onProfileUpdated(nextProfile);
      }
    } catch (err) {
      setError(err.message || 'Failed to regenerate roadmap.');
    } finally {
      setRegenerating(false);
    }
  };

  const togglePhase = (phaseNumber) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseNumber]: !prev[phaseNumber]
    }));
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-24 bg-stone-200 rounded-xl" />
        <div className="h-44 bg-stone-200 rounded-xl" />
        <div className="h-44 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  const isCareerUnset = Boolean(profile?.isCareerUnsure || !profile?.targetCareer || profile?.targetCareer === "I'm not sure yet");
  const progressPercent = roadmap?.progressPercent || 0;
  const completedCount = roadmap?.completedTasksCount || 0;
  const totalCount = roadmap?.totalTasksCount || 0;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={loadRoadmap} className="font-semibold underline shrink-0">
            Retry
          </button>
        </div>
      )}

      {!roadmap ? (
        <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-10 text-center space-y-4">
          <div className="w-11 h-11 rounded-lg bg-[#F2F0EB] border border-stone-200 text-blue-600 flex items-center justify-center mx-auto">
            <Map className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h1 className="text-xl font-bold text-slate-900">
              {isCareerUnset ? 'Choose a Target Career First' : 'Build Your Personalized Roadmap'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {isCareerUnset
                ? 'You selected "I’m not sure yet" during onboarding. Review your tailored career recommendations and lock in a target path to generate your weekly curriculum.'
                : `Generate a structured weekly roadmap calibrated to your ${weeklyHours}h/week pace for ${profile.targetCareer}.`}
            </p>
          </div>
          <div className="pt-1 flex justify-center gap-3">
            {isCareerUnset && onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                Open Career Discovery
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleRegenerateRoadmap()}
                disabled={regenerating}
                className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {regenerating ? 'Generating...' : 'Generate Roadmap Now'}
              </button>
            )}
          </div>
        </div>
      ) : (
      <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <Map className="w-3.5 h-3.5" />
            <span>Personalized Roadmap</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            {roadmap?.title || 'Career Learning Roadmap'}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Scoped to {weeklyHours}h/week • {timeline} target • {roadmap?.phases?.length || 0} sequential phases
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAdjustModal(true)}
            className="px-3.5 py-2 rounded-lg bg-white border border-stone-200 hover:border-stone-300 text-slate-800 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <span>Adjust Time & Pace</span>
          </button>

          <button
            type="button"
            onClick={() => handleRegenerateRoadmap()}
            disabled={regenerating}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            <span>Regenerate</span>
          </button>
        </div>
      </div>

      {/* Overall Completion Bar */}
      <section className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 block">
              Curriculum Completion
            </span>
            <div className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {progressPercent}% Complete
            </div>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200 tabular-nums">
            {completedCount} / {totalCount} tasks finished
          </span>
        </div>

        <div className="w-full bg-[#F2F0EB] rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {/* Phases Timeline */}
      <div className="space-y-4">
        {roadmap?.phases?.map((phase) => {
          const isExpanded = Boolean(expandedPhases[phase.phaseNumber]);
          const phaseTasks = [];
          (phase.weeks || []).forEach((w) => phaseTasks.push(...(w.tasks || [])));
          const completedInPhase = phaseTasks.filter((t) => t.completed).length;
          const phasePercent = phaseTasks.length > 0 ? Math.round((completedInPhase / phaseTasks.length) * 100) : 0;

          return (
            <section
              key={phase.phaseNumber}
              className="bg-white rounded-xl border border-stone-200 overflow-hidden"
            >
              {/* Phase Header */}
              <button
                type="button"
                onClick={() => togglePhase(phase.phaseNumber)}
                className="w-full text-left px-6 py-4 bg-[#FAF9F6] hover:bg-[#F4F2EC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200"
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    0{phase.phaseNumber}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-blue-600 font-semibold uppercase">
                      <span>{phase.duration}</span>
                      <span className="text-stone-300">•</span>
                      <span className="text-stone-500">{phaseTasks.length} tasks</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">{phase.title}</h2>
                    <p className="text-xs text-stone-600 mt-0.5">{phase.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                  <div className="text-right">
                    <span className="text-xs font-mono font-semibold text-slate-800 tabular-nums">
                      {phasePercent}%
                    </span>
                    <div className="w-20 bg-stone-200 rounded-full h-1.5 mt-1 overflow-hidden">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${phasePercent}%` }} />
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-stone-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-500" />
                  )}
                </div>
              </button>

              {/* Expanded Weeks */}
              {isExpanded && (
                <div className="p-5 sm:p-6 space-y-5">
                  {phase.weeks?.map((week) => (
                    <div
                      key={week.weekNumber}
                      className="rounded-lg border border-stone-200 p-4 sm:p-5 space-y-4 bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200">
                            Week {week.weekNumber}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">{week.topic}</h3>
                        </div>
                        <span className="text-xs font-mono text-stone-500 tabular-nums">
                          {week.durationHours}h weekly budget
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        <strong className="text-slate-800">Objective:</strong> {week.objectives}
                      </p>

                      {/* Interactive Task List */}
                      <div className="space-y-2">
                        {week.tasks?.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => handleToggleTask(task.id)}
                            className={`p-3.5 rounded-lg border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                              task.completed
                                ? 'bg-[#FAF9F6] border-stone-200 text-stone-400'
                                : 'bg-white border-stone-200 hover:border-blue-400 text-slate-900'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <button
                                type="button"
                                aria-label={`Toggle ${task.title}`}
                                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                  task.completed
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'border-stone-300 bg-white'
                                }`}
                              >
                                {task.completed && <Check className="w-3 h-3" />}
                              </button>
                              <div className="min-w-0">
                                <p className={`text-xs font-semibold ${task.completed ? 'line-through' : ''}`}>
                                  {task.title}
                                </p>
                                <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                                  {task.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {task.resource && (
                                <span className="hidden md:inline-block text-[10px] font-mono text-stone-600 bg-[#F8F7F4] border border-stone-200 px-2 py-0.5 rounded">
                                  {task.resource}
                                </span>
                              )}
                              <span className="text-[11px] font-mono text-stone-600 bg-[#F2F0EB] px-2 py-0.5 rounded tabular-nums">
                                {task.estimatedMinutes}m
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Milestone & Practical Build */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                        {week.milestone && (
                          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-blue-600 font-semibold block mb-0.5">
                              Milestone
                            </span>
                            <span className="text-slate-800">{week.milestone}</span>
                          </div>
                        )}
                        {week.practicalExercise && (
                          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-semibold block mb-0.5">
                              Practical Exercise
                            </span>
                            <span className="text-slate-800">{week.practicalExercise}</span>
                          </div>
                        )}
                        {week.projectAssignment && (
                          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-semibold block mb-0.5">
                              Project Assignment
                            </span>
                            <span className="text-slate-800">{week.projectAssignment}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Adjust Time & Pace Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-xl border border-stone-200 shadow-2xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Adjust Roadmap Time & Pace</h3>
              <p className="text-xs text-stone-500 mt-1">
                Update your weekly availability and rebuild your schedule.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">Weekly Study Hours</label>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 tabular-nums">
                  {weeklyHours}h / week
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="35"
                step="1"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Target Timeline</label>
              <div className="grid grid-cols-3 gap-2">
                {['1 month', '3 months', '6 months'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimeline(t)}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      timeline === t
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAdjustModal(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRegenerateRoadmap(weeklyHours, timeline)}
                disabled={regenerating}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
              >
                {regenerating ? 'Updating...' : 'Save & Regenerate'}
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
      <AiDisclaimerNote contextLabel="Personalized roadmap steps and timelines" />
    </div>
  );
}
