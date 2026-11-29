import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  ArrowRight,
  Clock,
  FolderGit2,
  Map
} from 'lucide-react';
import { api } from '../api.js';

export default function ProgressPage({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    const loadProgress = async () => {
      try {
        setLoading(true);
        setError('');
        const [sumRes, profRes] = await Promise.all([
          api.getProgressSummary(),
          api.getProfile()
        ]);
        if (sumRes) setSummary(sumRes);
        if (profRes?.profile) setProfile(profRes.profile);
      } catch (err) {
        setError(err.message || 'Failed to load verified progress telemetry.');
      } finally {
        setLoading(false);
      }
    };
    loadProgress();
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-20 bg-stone-200 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-24 bg-stone-200 rounded-xl" />
          <div className="h-24 bg-stone-200 rounded-xl" />
          <div className="h-24 bg-stone-200 rounded-xl" />
          <div className="h-24 bg-stone-200 rounded-xl" />
        </div>
        <div className="h-72 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  const readinessScore = summary?.readinessScore || 0;
  const streak = summary?.currentStreak || 0;
  const hoursLogged = summary?.totalHoursLogged || 0;
  const roadmapPercent = summary?.roadmapProgress || 0;
  const completedTasks = summary?.completedTasksCount || 0;
  const totalTasks = summary?.totalTasksCount || 0;
  const skillSummary = summary?.skillSummary || { strong: 0, developing: 0, missing: 0 };
  const totalSkillsCount = Math.max(1, skillSummary.strong + skillSummary.developing + skillSummary.missing);
  const weeklyData = summary?.weeklyActivity || [];
  const maxWeeklyHour = Math.max(...weeklyData.map((d) => d.hours || 0), 2);
  const hasAnyWeeklyActivity = weeklyData.some((d) => d.hours > 0 || d.tasksCompleted > 0);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Progress & Consistency</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Verified Learning Progress
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Every metric below reflects actual completed roadmap tasks, daily missions, and saved projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('mission')}
          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start md:self-auto transition-colors"
        >
          <span>Complete Today’s Mission</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* 4 Honest Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <span className="text-[11px] font-mono uppercase text-stone-500 block">Readiness Score</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">{readinessScore}%</div>
          <p className="text-[11px] text-stone-500 mt-1 truncate">
            {profile?.targetCareer && profile.targetCareer !== "I'm not sure yet"
              ? profile.targetCareer
              : 'Target not set'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <span className="text-[11px] font-mono uppercase text-stone-500 block">Active Streak</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">
            {streak} {streak === 1 ? 'day' : 'days'}
          </div>
          <p className="text-[11px] text-stone-500 mt-1">Consecutive days with logged progress</p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <span className="text-[11px] font-mono uppercase text-stone-500 block">Verified Hours</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">{hoursLogged}h</div>
          <p className="text-[11px] text-stone-500 mt-1">
            Weekly goal: {summary?.weeklyGoalHours || 10}h
          </p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <span className="text-[11px] font-mono uppercase text-stone-500 block">Roadmap Done</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tabular-nums">{roadmapPercent}%</div>
          <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
            {completedTasks} / {totalTasks} tasks completed
          </p>
        </div>
      </div>

      {/* Main Chart + Skill Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Activity Chart (8 cols) */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-stone-200 p-6 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">7-Day Learning Consistency</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Real logged hours across the last 7 calendar days.
              </p>
            </div>
            {hoveredDay && (
              <div className="text-xs font-mono bg-[#FAF9F6] border border-stone-200 px-2.5 py-1 rounded text-slate-800 tabular-nums">
                {hoveredDay.day} ({hoveredDay.date}): {hoveredDay.hours}h • {hoveredDay.tasksCompleted} tasks
              </div>
            )}
          </div>

          {!hasAnyWeeklyActivity ? (
            <div className="h-52 rounded-lg bg-[#FAF9F6] border border-dashed border-stone-300 flex flex-col items-center justify-center p-6 text-center">
              <Clock className="w-7 h-7 text-stone-400 mb-2" />
              <p className="text-xs font-semibold text-slate-800">No learning activity logged in the past 7 days</p>
              <p className="text-[11px] text-stone-500 mt-1 max-w-sm">
                Complete a task in Today’s Mission or check off a module in your Roadmap to record genuine study time here.
              </p>
            </div>
          ) : (
            <div className="pt-2">
              <svg viewBox="0 0 700 210" className="w-full h-52 overflow-visible" role="img" aria-label="Weekly learning hours chart">
                {/* Horizontal subtle grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = 175 - ratio * 145;
                  const val = Math.round(maxWeeklyHour * ratio * 10) / 10;
                  return (
                    <g key={idx}>
                      <line x1="36" y1={y} x2="685" y2={y} stroke="#ECEAE4" strokeWidth="1" />
                      <text x="28" y={y + 3} textAnchor="end" fontSize="10" fill="#78716C" fontFamily="monospace">
                        {val}h
                      </text>
                    </g>
                  );
                })}

                {weeklyData.map((d, idx) => {
                  const barWidth = 44;
                  const slotWidth = 90;
                  const x = 55 + idx * slotWidth;
                  const barH = d.hours > 0 ? Math.max(8, (d.hours / maxWeeklyHour) * 145) : 3;
                  const y = 175 - barH;
                  const isHovered = hoveredDay?.date === d.date;

                  return (
                    <g
                      key={d.date}
                      onMouseEnter={() => setHoveredDay(d)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barH}
                        rx="4"
                        fill={d.hours > 0 ? (isHovered ? '#1D4ED8' : '#2563EB') : '#E6E4DD'}
                      />
                      {d.hours > 0 && (
                        <text
                          x={x + barWidth / 2}
                          y={y - 6}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#0F172A"
                          fontFamily="monospace"
                        >
                          {d.hours}h
                        </text>
                      )}
                      <text
                        x={x + barWidth / 2}
                        y="196"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#57534E"
                      >
                        {d.day}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          <div className="px-4 py-3 rounded-lg bg-[#FAF9F6] border border-stone-200 flex items-center justify-between text-xs">
            <span className="text-stone-600">Weekly Goal Fulfillment</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {Math.min(100, Math.round((hoursLogged / (summary?.weeklyGoalHours || 10)) * 100))}% of {summary?.weeklyGoalHours || 10}h target
            </span>
          </div>
        </section>

        {/* Skill Breakdown & Upcoming Milestones (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Competency Breakdown</h2>

            <div className="space-y-3">
              {[
                { label: 'Strong', count: skillSummary.strong, color: 'bg-emerald-600' },
                { label: 'Skills to Improve', count: skillSummary.developing, color: 'bg-amber-500' },
                { label: 'Missing', count: skillSummary.missing, color: 'bg-red-500' }
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-600 font-medium">{item.label}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">{item.count}</span>
                  </div>
                  <div className="w-full bg-[#F2F0EB] rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`${item.color} h-1.5 rounded-full`}
                      style={{ width: `${(item.count / totalSkillsCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('skill-gap')}
              className="w-full py-2 rounded-lg border border-stone-200 hover:border-stone-300 text-xs font-semibold text-slate-700"
            >
              Inspect Skill Gap Radar →
            </button>
          </section>

          <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Upcoming Milestones</h2>
            </div>

            {summary?.upcomingMilestones?.length > 0 ? (
              <div className="space-y-2.5">
                {summary.upcomingMilestones.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs">
                    <span className="font-mono text-[10px] uppercase text-blue-600 font-semibold block">
                      Week {m.week} • {m.topic}
                    </span>
                    <span className="text-slate-900 font-medium mt-0.5 block">{m.milestone}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">All current roadmap milestones complete.</p>
            )}
          </section>
        </div>
      </div>

      {/* Bottom Row: Portfolio Status + Verified Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Portfolio Projects</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage →
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
              <span className="text-[10px] font-mono uppercase text-stone-500 block">Planned</span>
              <span className="text-xl font-bold text-slate-900 mt-1 block tabular-nums">
                {summary?.projects?.planned || 0}
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200">
              <span className="text-[10px] font-mono uppercase text-blue-700 block">In Progress</span>
              <span className="text-xl font-bold text-slate-900 mt-1 block tabular-nums">
                {summary?.projects?.inProgress || 0}
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
              <span className="text-[10px] font-mono uppercase text-emerald-700 block">Completed</span>
              <span className="text-xl font-bold text-slate-900 mt-1 block tabular-nums">
                {summary?.projects?.completed || 0}
              </span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Verified Activity Log</h2>

          {summary?.recentActivity?.length > 0 ? (
            <div className="divide-y divide-stone-100">
              {summary.recentActivity.slice(0, 5).map((act) => (
                <div key={act.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="text-slate-800 font-medium truncate">{act.title}</span>
                  </div>
                  <span className="font-mono text-[11px] text-stone-400 shrink-0 tabular-nums">
                    {new Date(act.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    {act.minutes > 0 ? ` • ${act.minutes}m` : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-500">
              No actions recorded yet. Every completed task and saved project appears here automatically.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
