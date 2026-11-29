import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Target
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

const ALL_CAREERS = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'AI/ML Engineer',
  'Data Scientist',
  'Data Analyst',
  'Cybersecurity Engineer',
  'Cloud/DevOps Engineer',
  'Software Engineer',
  'UI/UX Designer'
];

export default function SkillGapPage({ onNavigate, onProfileUpdated }) {
  const [targetCareer, setTargetCareer] = useState('Full Stack Developer');
  const [profile, setProfile] = useState(null);
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [updatingGoal, setUpdatingGoal] = useState(false);

  const loadData = async (careerOverride) => {
    try {
      setError('');
      if (!gapData) setLoading(true);
      else setIsAnalyzing(true);

      const profRes = await api.getProfile();
      const prof = profRes?.profile || {};
      setProfile(prof);

      const effectiveCareer =
        careerOverride ||
        (prof.targetCareer && prof.targetCareer !== "I'm not sure yet"
          ? prof.targetCareer
          : 'Full Stack Developer');

      setTargetCareer(effectiveCareer);
      const gapRes = await api.getSkillGap(effectiveCareer, prof.skills || []);
      if (gapRes) setGapData(gapRes);
    } catch (err) {
      setError(err.message || 'Failed to run skill gap analysis.');
    } finally {
      setLoading(false);
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCareerSwitch = (newCareer) => {
    setTargetCareer(newCareer);
    loadData(newCareer);
  };

  const handleLockTargetAndRoadmap = async () => {
    setUpdatingGoal(true);
    setError('');
    try {
      const res = await api.selectTargetCareer(targetCareer);
      await api.generateRoadmap({
        targetCareer,
        weeklyHours: profile?.weeklyHours || 10,
        desiredTimeline: profile?.targetTimeline || '3 months',
        experienceLevel: profile?.experienceLevel || 'Beginner'
      });
      if (onProfileUpdated && res?.profile) onProfileUpdated(res.profile);
      onNavigate('roadmap');
    } catch (err) {
      setError(err.message || 'Unable to update target career and roadmap.');
    } finally {
      setUpdatingGoal(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-24 bg-stone-200 rounded-xl" />
        <div className="h-64 bg-stone-200 rounded-xl" />
      </div>
    );
  }

  const readinessScore = gapData?.readinessScore || 0;
  const strongSkills = gapData?.strongSkills || [];
  const developingSkills = gapData?.developingSkills || [];
  const missingSkills = gapData?.missingSkills || [];

  const allBenchmarks = [...strongSkills, ...developingSkills, ...missingSkills];
  const isDifferentFromProfileGoal = profile?.targetCareer !== targetCareer;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-5 border-b border-stone-200 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-[11px] font-mono font-semibold uppercase tracking-widest">
            <Target className="w-3.5 h-3.5" />
            <span>Skill Gap Analysis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Current Skills vs. {targetCareer} Requirements
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Diagnosing your {(profile?.skills || []).length} listed skills against production expectations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-stone-200">
            <span className="text-xs font-medium text-stone-500">Benchmark role:</span>
            <select
              value={targetCareer}
              onChange={(e) => handleCareerSwitch(e.target.value)}
              disabled={isAnalyzing}
              className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {ALL_CAREERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {isDifferentFromProfileGoal && (
            <button
              type="button"
              onClick={handleLockTargetAndRoadmap}
              disabled={updatingGoal}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              {updatingGoal ? 'Updating...' : `Set as Target & Build Roadmap`}
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* VISUAL BENCHMARK COMPARISON CHART + READINESS SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Visual Proficiency vs Target Benchmark Bar Visualization (8 cols) */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-stone-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Competency Alignment Visualization</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Solid bar shows your current proficiency; vertical marker indicates required target level.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-stone-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Strong
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Improve
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-500" /> Missing
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {allBenchmarks.map((sk) => {
              const cur = sk.currentScore ?? (sk.status === 'Strong' ? 85 : sk.status === 'Developing' ? 40 : 0);
              const tgt = sk.targetScore ?? 75;
              const barColor =
                sk.status === 'Strong'
                  ? 'bg-emerald-600'
                  : sk.status === 'Developing'
                  ? 'bg-amber-500'
                  : 'bg-red-500';

              return (
                <div key={sk.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{sk.name}</span>
                    <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                      <span className="text-stone-500">
                        You: <strong className="text-slate-900">{sk.currentLevel}</strong>
                      </span>
                      <span className="text-stone-300">/</span>
                      <span className="text-stone-500">
                        Target: <strong className="text-blue-600">{sk.targetLevel}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Comparative Bar Track with Target Zone & Benchmark Marker */}
                  <div className="relative h-3 bg-[#F2F0EB] rounded-full overflow-visible">
                    {/* Target Zone Shading */}
                    <div
                      className={`absolute inset-y-0 left-0 rounded-full ${
                        sk.status === 'Missing' ? 'bg-red-100/80 border border-red-200/80' : 'bg-blue-100/70'
                      }`}
                      style={{ width: `${Math.min(100, tgt)}%` }}
                    />
                    {/* Current Mastery Bar */}
                    {cur > 0 && (
                      <div
                        className={`relative h-3 rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${cur}%` }}
                      />
                    )}
                    {/* Target Threshold Vertical Marker */}
                    <div
                      title={`Required target: ${sk.targetLevel}`}
                      className="absolute top-[-3px] bottom-[-3px] w-0.5 bg-slate-900"
                      style={{ left: `${Math.min(98, tgt)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Readiness Scorecard (4 cols) */}
        <section className="lg:col-span-4 bg-white rounded-xl border border-stone-200 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-stone-500">
                Readiness Assessment
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#FAF9F6] border border-stone-200 text-stone-500">
                {gapData?.isDemoMode === false ? 'Gemini Live' : 'Demo Rubric'}
              </span>
            </div>
            <div className="text-4xl font-bold text-slate-900 tabular-nums">{readinessScore}%</div>
            <p className="text-xs text-stone-600 leading-relaxed">{gapData?.summary}</p>

            <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">Strong competencies</span>
                <span className="font-mono font-bold text-emerald-700 tabular-nums">{strongSkills.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-600">Skills to improve</span>
                <span className="font-mono font-bold text-amber-700 tabular-nums">{developingSkills.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-600">Missing competencies</span>
                <span className="font-mono font-bold text-red-700 tabular-nums">{missingSkills.length}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <span>Bridge Gaps in Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      </div>

      {/* 3 STRUCTURED COMPETENCY SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Strong Skills */}
        <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Strong Skills ({strongSkills.length})</h3>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Verified
            </span>
          </div>

          {strongSkills.length === 0 ? (
            <p className="text-xs text-stone-500 py-6 text-center">
              No skills yet meet the target tier. Elevating skills in the next column will unlock them here.
            </p>
          ) : (
            <div className="space-y-3">
              {strongSkills.map((sk) => (
                <div key={sk.name} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{sk.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      {sk.currentLevel}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{sk.insight}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Skills to Improve */}
        <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">Skills to Improve ({developingSkills.length})</h3>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              Level Up
            </span>
          </div>

          {developingSkills.length === 0 ? (
            <p className="text-xs text-stone-500 py-6 text-center">No partially matched skills.</p>
          ) : (
            <div className="space-y-3">
              {developingSkills.map((sk) => (
                <div key={sk.name} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{sk.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-800">
                      {sk.currentLevel} → {sk.targetLevel}
                    </span>
                  </div>
                  {sk.whyItMatters && (
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      <strong className="text-slate-700">Why it matters:</strong> {sk.whyItMatters}
                    </p>
                  )}
                  <p className="text-xs text-slate-800 bg-white p-2.5 rounded border border-stone-200 leading-relaxed">
                    <span className="font-mono text-[10px] uppercase text-blue-600 block mb-0.5">What to learn</span>
                    {sk.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Missing Skills */}
        <section className="bg-white rounded-xl border border-stone-200 p-5 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">Missing Skills ({missingSkills.length})</h3>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
              Priority
            </span>
          </div>

          {missingSkills.length === 0 ? (
            <p className="text-xs text-stone-500 py-6 text-center">No missing baseline skills for this role.</p>
          ) : (
            <div className="space-y-3">
              {missingSkills.map((sk) => (
                <div key={sk.name} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{sk.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-50 text-red-700">
                      {sk.priority}
                    </span>
                  </div>
                  {sk.whyItMatters && (
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      <strong className="text-slate-700">Why it matters:</strong> {sk.whyItMatters}
                    </p>
                  )}
                  <p className="text-xs text-slate-800 bg-white p-2.5 rounded border border-stone-200 leading-relaxed">
                    <span className="font-mono text-[10px] uppercase text-blue-600 block mb-0.5">
                      Learn up to {sk.targetLevel}
                    </span>
                    {sk.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <AiDisclaimerNote contextLabel="Skill readiness and gap analysis" />
    </div>
  );
}
