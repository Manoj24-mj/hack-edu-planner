import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Scale,
  X
} from 'lucide-react';
import { api } from '../api.js';
import AiDisclaimerNote from '../components/AiDisclaimerNote.jsx';

export default function CareerDiscoveryPage({ onNavigate, onProfileUpdated }) {
  const [recommendations, setRecommendations] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [showComparePanel, setShowComparePanel] = useState(false);
  const [settingCareer, setSettingCareer] = useState(null);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        setLoading(true);
        setError('');
        const [recsRes, profRes] = await Promise.all([
          api.getCareerRecommendations(),
          api.getProfile()
        ]);
        if (recsRes?.recommendations) {
          setRecommendations(recsRes.recommendations);
          setIsDemoMode(Boolean(recsRes.isDemoMode));
        }
        if (profRes?.profile) {
          setProfile(profRes.profile);
        }
      } catch (err) {
        setError(err.message || 'Failed to load career recommendations.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, []);

  const handleSelectTarget = async (careerTitle) => {
    setSettingCareer(careerTitle);
    setError('');
    try {
      const res = await api.selectTargetCareer(careerTitle);
      await api.generateRoadmap({
        targetCareer: careerTitle,
        weeklyHours: profile?.weeklyHours || 10,
        desiredTimeline: profile?.targetTimeline || '3 months',
        experienceLevel: profile?.experienceLevel || 'Beginner'
      });
      if (onProfileUpdated && res?.profile) onProfileUpdated(res.profile);
      onNavigate('skill-gap');
    } catch (err) {
      setError(err.message || 'Unable to set target career. Please try again.');
    } finally {
      setSettingCareer(null);
    }
  };

  const toggleCompare = (career) => {
    setSelectedForCompare((prev) => {
      if (prev.some((c) => c.title === career.title)) {
        return prev.filter((c) => c.title !== career.title);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), career];
      }
      return [...prev, career];
    });
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-20 bg-stone-200 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <Compass className="w-3.5 h-3.5" />
            <span>Career Discovery</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Recommended Paths for Your Profile
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Analyzed from {profile?.degree || 'your degree'} ({profile?.branch || 'Tech'}), {(profile?.skills || []).length} listed skills, and interests in {(profile?.interests || []).slice(0, 3).join(', ') || 'technology'}.
          </p>
        </div>

        {selectedForCompare.length > 0 && (
          <div className="flex items-center gap-2.5 bg-white px-3 py-2 rounded-lg border border-stone-200 shadow-xs shrink-0">
            <span className="text-xs font-medium text-stone-700 tabular-nums">
              {selectedForCompare.length} selected
            </span>
            <button
              type="button"
              onClick={() => setShowComparePanel(true)}
              className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare ({selectedForCompare.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedForCompare([])}
              aria-label="Clear comparison"
              className="p-1 text-stone-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* Transparent Scoring Basis Strip */}
      <div className="px-4 py-3 rounded-lg bg-[#F2F0EB] border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-700">
        <div>
          <strong className="text-slate-900">Transparent Estimation:</strong> Match scores reflect interest alignment (45%), current skill overlap (35%), and academic synergy (20%)—designed as directional guidance, not rigid guarantees.
        </div>
        <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-600">
          {isDemoMode ? 'Demo Scoring Engine' : 'Gemini 2.0 Live'}
        </span>
      </div>

      {/* Career Cards Grid (2x2 Editorial Matrix) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recommendations.map((career) => {
          const isCurrent = profile?.targetCareer === career.title && !profile?.isCareerUnsure;
          const isComparing = selectedForCompare.some((c) => c.title === career.title);
          const criteria = career.matchCriteria || {
            interestScore: 84,
            skillOverlapScore: 76,
            academicSynergy: 85
          };

          return (
            <article
              key={career.title}
              className={`bg-white rounded-xl border p-6 flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'border-blue-600 ring-1 ring-blue-600/20'
                  : isComparing
                  ? 'border-slate-900'
                  : 'border-stone-200 hover:border-stone-300'
              }`}
            >
              <div className="space-y-4">
                {/* Top Meta Row */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800 border border-stone-200">
                        {career.difficulty}
                      </span>
                      {career.outlook && (
                        <span className="text-[11px] text-stone-500">{career.outlook}</span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">{career.title}</h2>
                  </div>

                  <div className="text-right px-3 py-1.5 rounded-lg bg-[#FAF9F6] border border-stone-200 shrink-0">
                    <span className="text-[10px] font-mono uppercase text-stone-500 block">Match</span>
                    <span className="text-lg font-bold text-blue-600 tabular-nums">
                      {career.matchPercentage}%
                    </span>
                  </div>
                </div>

                {/* Career Overview */}
                {career.description && (
                  <p className="text-sm text-stone-700 leading-relaxed">{career.description}</p>
                )}

                {/* Why It Matches */}
                <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs text-slate-800 leading-relaxed">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-blue-600 font-semibold block mb-1">
                    Why this fits you
                  </span>
                  {career.matchReason}
                </div>

                {/* Transparent Criteria Bars */}
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {[
                    { label: 'Interests', val: criteria.interestScore },
                    { label: 'Skill overlap', val: criteria.skillOverlapScore },
                    { label: 'Academics', val: criteria.academicSynergy }
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                        <span>{item.label}</span>
                        <span className="font-mono text-slate-800 tabular-nums">{item.val}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#F2F0EB] rounded-full overflow-hidden">
                        <div className="h-1.5 bg-slate-900 rounded-full" style={{ width: `${item.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Day-in-the-Life Responsibilities */}
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 block mb-1.5">
                    What you actually do in this job
                  </span>
                  <ul className="space-y-1">
                    {career.typicalResponsibilities?.slice(0, 3).map((resp, rIdx) => (
                      <li key={rIdx} className="text-xs text-stone-600 flex items-start gap-2">
                        <span className="text-blue-600 font-bold mt-0.5">•</span>
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Required Skills */}
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 block mb-1.5">
                    Required Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {career.requiredSkills?.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded text-xs font-medium bg-[#F8F7F4] border border-stone-200 text-slate-800"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-6 pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectTarget(career.title)}
                  disabled={isCurrent || settingCareer === career.title}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-slate-900 hover:bg-blue-600 text-white'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Active Target Career</span>
                    </>
                  ) : settingCareer === career.title ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Select Target & Analyze Gaps</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(career)}
                  className={`py-2.5 px-3.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isComparing
                      ? 'border-slate-900 bg-[#F2F0EB] text-slate-900'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                  }`}
                >
                  {isComparing ? 'In Compare' : '+ Compare'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* SIDE-BY-SIDE COMPARISON MODAL */}
      {showComparePanel && selectedForCompare.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-5xl bg-white rounded-xl border border-stone-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-stone-200 bg-[#FAF9F6] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Side-by-Side Career Comparison</h3>
              </div>
              <button
                type="button"
                aria-label="Close comparison"
                onClick={() => setShowComparePanel(false)}
                className="p-1.5 text-stone-400 hover:text-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="py-3 pr-4 font-mono uppercase text-[11px] text-stone-500 w-36">Dimension</th>
                    {selectedForCompare.map((c) => (
                      <th key={c.title} className="py-3 px-4 font-bold text-sm text-slate-900">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-stone-600">Match Score</td>
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4 font-mono font-bold text-blue-600 text-sm tabular-nums">
                        {c.matchPercentage}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-stone-600">Learning Curve</td>
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4 text-slate-800 font-medium">{c.difficulty}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-stone-600 align-top">Why it fits</td>
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4 text-stone-600 leading-relaxed align-top">
                        {c.matchReason}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-stone-600 align-top">Core Skills</td>
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4 align-top">
                        <div className="flex flex-wrap gap-1">
                          {c.requiredSkills?.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded bg-[#F2F0EB] text-slate-800">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-stone-600 align-top">First Step</td>
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4 text-slate-800 align-top leading-relaxed">
                        {c.recommendedNextStep}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4" />
                    {selectedForCompare.map((c) => (
                      <td key={c.title} className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowComparePanel(false);
                            handleSelectTarget(c.title);
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-semibold text-xs transition-colors"
                        >
                          Choose {c.title}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      <AiDisclaimerNote contextLabel="Career match recommendations" />
    </div>
  );
}
