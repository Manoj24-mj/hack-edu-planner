import React, { useState, useEffect } from 'react';
import {
  Zap,
  Check,
  Clock,
  RefreshCw,
  SlidersHorizontal,
  ArrowRight
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

export default function MissionsPage({ onNavigate }) {
  const [mission, setMission] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [dailyHours, setDailyHours] = useState(2);
  const [showTimeModal, setShowTimeModal] = useState(false);

  const loadMission = async () => {
    try {
      setLoading(true);
      setError('');
      const [msnRes, profRes] = await Promise.all([
        api.getTodayMission(),
        api.getProfile()
      ]);

      if (msnRes?.mission) {
        setMission(msnRes.mission);
        setDailyHours(msnRes.mission.dailyHours || 2);
      }
      if (profRes?.profile) {
        setProfile(profRes.profile);
      }
    } catch (err) {
      setError(err.message || 'Failed to load daily mission.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMission();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      setError('');
      const res = await api.toggleMissionTask(taskId);
      if (res?.mission) {
        setMission(res.mission);
      }
    } catch (err) {
      setError(err.message || 'Failed to update mission task.');
    }
  };

  const handleRegenerate = async (hours = dailyHours) => {
    setRegenerating(true);
    setError('');
    try {
      const res = await api.generateTodayMission(hours);
      if (res?.mission) {
        setMission(res.mission);
        setShowTimeModal(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to regenerate daily mission.');
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-32 bg-stone-200 rounded-xl" />
        <div className="h-28 bg-stone-200 rounded-xl" />
        <div className="h-28 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  const tasks = mission?.tasks || [];
  const completedCount = tasks.filter((t) => t.completed).length;
  const allCompleted = tasks.length > 0 && completedCount === tasks.length;
  const totalMinutes = tasks.reduce((sum, t) => sum + (t.estimatedDuration || 0), 0);

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <Zap className="w-3.5 h-3.5" />
            <span>Signature Daily Protocol</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Today’s Mission
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Three focused actions calibrated to your roadmap progress and {dailyHours}h daily time budget.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowTimeModal(true)}
            className="px-3.5 py-2 rounded-lg bg-white border border-stone-200 hover:border-stone-300 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <span>Adjust Today’s Time</span>
          </button>

          <button
            type="button"
            onClick={() => handleRegenerate()}
            disabled={regenerating}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            <span>Regenerate Mission</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* Mission Brief Card */}
      <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
              {' • '}
              {profile?.targetCareer || 'Career Track'}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Focus: {mission?.focusArea || 'Core Skill Execution'}
            </h2>
          </div>

          <div className="flex items-center gap-4 bg-[#FAF9F6] px-4 py-2.5 rounded-lg border border-stone-200 shrink-0">
            <div>
              <span className="text-[10px] font-mono uppercase text-stone-500 block">Progress</span>
              <span className="text-lg font-bold text-slate-900 tabular-nums">{completedCount} / 3</span>
            </div>
            <div className="h-8 w-px bg-stone-200" />
            <div>
              <span className="text-[10px] font-mono uppercase text-stone-500 block">Allocated</span>
              <span className="text-lg font-bold text-blue-600 tabular-nums">{totalMinutes}m</span>
            </div>
          </div>
        </div>

        <div className="w-full bg-[#F2F0EB] rounded-full h-2 overflow-hidden">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / 3) * 100}%` }}
          />
        </div>

        <p className="font-editorial italic text-base text-stone-600">
          “{mission?.motivationQuote || 'Clarity comes from small finished pieces. Complete today’s 3 tasks and stop guilt-free.'}”
        </p>
      </section>

      {/* Completion Confirmation */}
      {allCompleted && (
        <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
          <div>
            <div className="text-sm font-bold text-emerald-950">Daily Mission Complete</div>
            <p className="text-xs text-emerald-800 mt-0.5">
              All 3 tasks finished and logged to your verified progress history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="shrink-0 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>Inspect Progress</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3 Daily Tasks */}
      <div className="space-y-3">
        {tasks.map((task, idx) => (
          <div
            key={task.id || idx}
            onClick={() => handleToggleTask(task.id)}
            className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
              task.completed
                ? 'bg-[#FAF9F6] border-stone-200 opacity-75'
                : 'bg-white border-stone-200 hover:border-blue-400'
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <button
                type="button"
                aria-label={`Toggle task ${idx + 1}`}
                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  task.completed
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'border-stone-300 bg-white'
                }`}
              >
                {task.completed && <Check className="w-3.5 h-3.5" />}
              </button>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="text-blue-600 font-semibold">0{idx + 1}</span>
                  <span className="px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200">
                    {task.difficulty}
                  </span>
                  <span className="text-stone-500 inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {task.estimatedDuration} mins
                  </span>
                </div>

                <h3
                  className={`text-base font-bold ${
                    task.completed ? 'line-through text-stone-400' : 'text-slate-900'
                  }`}
                >
                  {task.task}
                </h3>

                <p className="text-xs text-stone-600 leading-relaxed">
                  <strong className="text-slate-800">Why this matters:</strong> {task.whyRecommended}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 self-start text-[11px] font-mono px-2.5 py-1 rounded border ${
                task.completed
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-[#FAF9F6] text-stone-600 border-stone-200'
              }`}
            >
              {task.completed ? 'Completed' : 'Pending'}
            </span>
          </div>
        ))}
      </div>

      {/* Adjust Daily Time Modal */}
      {showTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-xl border border-stone-200 shadow-2xl p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Adjust Available Time Today</h3>
              <p className="text-xs text-stone-500 mt-1">
                We will rebalance all 3 tasks so the total duration fits your schedule.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">Today’s Capacity</label>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 tabular-nums">
                  {dailyHours}h ({Math.round(dailyHours * 60)} mins)
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.5"
                value={dailyHours}
                onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowTimeModal(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRegenerate(dailyHours)}
                disabled={regenerating}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
              >
                {regenerating ? 'Rebalancing...' : 'Rebuild Today’s Mission'}
              </button>
            </div>
          </div>
        </div>
      )}
      <AiDisclaimerNote contextLabel="Daily AI mission blocks" />
    </div>
  );
}
