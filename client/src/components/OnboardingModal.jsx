import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { api } from '../api.js';

const INTEREST_OPTIONS = [
  'AI/ML',
  'Web Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'Mobile Development',
  'Software Engineering',
  'UI/UX'
];

const CAREER_OPTIONS = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'AI/ML Engineer',
  'Data Scientist',
  'Data Analyst',
  'Cybersecurity Engineer',
  'Cloud/DevOps Engineer',
  'Software Engineer',
  'UI/UX Designer',
  "I'm not sure yet"
];

const POPULAR_SKILLS = [
  'JavaScript', 'Python', 'React', 'HTML/CSS', 'Node.js', 'SQL', 'Git', 'TypeScript', 'Docker', 'Figma'
];

export default function OnboardingModal({ isOpen, onClose, onCompleted, existingProfile, user }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [name, setName] = useState(user?.name || '');
  const [education, setEducation] = useState(existingProfile?.education || 'Undergraduate');
  const [degree, setDegree] = useState(existingProfile?.degree || 'B.Tech');
  const [branch, setBranch] = useState(existingProfile?.branch || 'Computer Science & Engineering');
  const [semester, setSemester] = useState(existingProfile?.semester || '5th Semester (Year 3)');

  const [interests, setInterests] = useState(existingProfile?.interests || ['Web Development', 'Software Engineering']);

  const [skills, setSkills] = useState(
    existingProfile?.skills && existingProfile.skills.length > 0
      ? existingProfile.skills
      : []
  );
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner');

  const [targetCareer, setTargetCareer] = useState(existingProfile?.targetCareer || 'Full Stack Developer');
  const [dailyHours, setDailyHours] = useState(existingProfile?.dailyHours || 2);
  const [weeklyHours, setWeeklyHours] = useState(existingProfile?.weeklyHours || 12);
  const [targetTimeline, setTargetTimeline] = useState(existingProfile?.targetTimeline || '3 months');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSubmitError('');
      setName(user?.name || '');
      if (existingProfile) {
        setEducation(existingProfile.education || 'Undergraduate');
        setDegree(existingProfile.degree || 'B.Tech');
        setBranch(existingProfile.branch || 'Computer Science & Engineering');
        setSemester(existingProfile.semester || '5th Semester (Year 3)');
        setInterests(existingProfile.interests || ['Web Development']);
        setSkills(existingProfile.skills || []);
        setTargetCareer(existingProfile.targetCareer || 'Full Stack Developer');
        setDailyHours(existingProfile.dailyHours || 2);
        setWeeklyHours(existingProfile.weeklyHours || 12);
        setTargetTimeline(existingProfile.targetTimeline || '3 months');
      }
    }
  }, [isOpen, existingProfile, user]);

  if (!isOpen) return null;

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleAddSkill = (nameToAdd, levelToAdd) => {
    const sName = (nameToAdd || newSkillName).trim();
    if (!sName) return;
    if (skills.some((s) => s.name.toLowerCase() === sName.toLowerCase())) return;
    setSkills([...skills, { name: sName, level: levelToAdd || newSkillLevel }]);
    if (!nameToAdd) setNewSkillName('');
  };

  const handleRemoveSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleUpdateSkillLevel = (index, newLevel) => {
    const updated = [...skills];
    updated[index] = { ...updated[index], level: newLevel };
    setSkills(updated);
  };

  const handleSubmit = async () => {
    setSubmitError('');
    setLoading(true);
    try {
      const isUnsure = targetCareer === "I'm not sure yet";
      const payload = {
        name: name.trim(),
        education,
        degree,
        branch,
        semester,
        interests,
        skills,
        targetCareer,
        isCareerUnsure: isUnsure,
        dailyHours: Number(dailyHours),
        weeklyHours: Number(weeklyHours),
        targetTimeline,
        experienceLevel: skills.some((s) => s.level === 'Advanced')
          ? 'Advanced'
          : skills.some((s) => s.level === 'Intermediate')
          ? 'Intermediate'
          : 'Beginner'
      };
      const res = await api.submitOnboarding(payload);
      if (!isUnsure) {
        await api.generateRoadmap({
          targetCareer,
          weeklyHours: Number(weeklyHours),
          desiredTimeline: targetTimeline,
          experienceLevel: payload.experienceLevel
        });
      }
      onCompleted(res.profile, res.user, isUnsure);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Could not save onboarding profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['Profile', 'Interests', 'Skills', 'Career Goal', 'Schedule'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Clean Editorial Step Header */}
        <div className="px-6 py-5 border-b border-stone-200 bg-[#FAF9F6]">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-blue-600 font-semibold">
                Step {step} of 5
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {step === 1 && 'Academic & Personal Profile'}
                {step === 2 && 'Technology Interests'}
                {step === 3 && 'Current Skills & Proficiency'}
                {step === 4 && 'Career Direction'}
                {step === 5 && 'Weekly Availability & Timeline'}
              </h2>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close onboarding"
                className="p-1.5 text-stone-400 hover:text-slate-700 rounded-lg hover:bg-stone-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Step Breadcrumb Bar */}
          <div className="grid grid-cols-5 gap-1.5 mt-4">
            {stepLabels.map((lbl, idx) => {
              const sNum = idx + 1;
              const active = sNum === step;
              const done = sNum < step;
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => sNum <= step && setStep(sNum)}
                  className="text-left group"
                >
                  <div
                    className={`h-1 rounded-full transition-colors ${
                      done ? 'bg-slate-900' : active ? 'bg-blue-600' : 'bg-stone-200'
                    }`}
                  />
                  <span
                    className={`block text-[10px] mt-1 font-medium truncate ${
                      active ? 'text-blue-600 font-semibold' : done ? 'text-slate-700' : 'text-stone-400'
                    }`}
                  >
                    {sNum}. {lbl}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Body */}
        <div className="p-6 md:p-7 overflow-y-auto flex-1">
          {step === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-sm text-stone-600">
                Pathora calibrates career recommendations, skill benchmarks, and weekly milestones to your academic stage.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Education level</label>
                  <select
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option>Undergraduate</option>
                    <option>Postgraduate / Master's</option>
                    <option>Diploma / Associate</option>
                    <option>High School / Self-Taught</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
                  <input
                    type="text"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g. B.Tech, B.S., BCA"
                    className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Branch / Major</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current semester / year</label>
                  <input
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    placeholder="e.g. 5th Semester (Year 3)"
                    className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-sm text-stone-600">
                Select the domains you are most curious about exploring. Pick as many as apply.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`p-3.5 rounded-lg border text-left transition-all flex flex-col justify-between min-h-[76px] ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                          : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-snug">{item}</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`text-[10px] font-mono ${selected ? 'text-blue-700' : 'text-stone-400'}`}>
                          {selected ? 'Selected' : 'Add'}
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-sm text-stone-600">
                Add your current technical skills and proficiency. Pathora skips introductory drills where you are already strong.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 rounded-lg bg-[#F8F7F4] border border-stone-200">
                <input
                  type="text"
                  placeholder="Type a skill (e.g. React, SQL, Python)"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                  className="flex-1 px-3 py-1.5 text-sm border border-stone-200 rounded-md bg-white focus:outline-none focus:border-blue-600"
                />
                <select
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-stone-200 rounded-md bg-white focus:outline-none"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleAddSkill()}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-blue-600 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 block mb-1.5">
                  Quick add
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SKILLS.map((skill) => {
                    const alreadyAdded = skills.some((s) => s.name.toLowerCase() === skill.toLowerCase());
                    return (
                      <button
                        key={skill}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddSkill(skill, 'Beginner')}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          alreadyAdded
                            ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-default'
                            : 'bg-white hover:border-blue-400 hover:text-blue-700 text-stone-700 border-stone-200'
                        }`}
                      >
                        {alreadyAdded ? `✓ ${skill}` : `+ ${skill}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1 pt-1">
                {skills.length === 0 ? (
                  <div className="p-5 text-center rounded-lg border border-dashed border-stone-300 text-stone-500 text-xs">
                    Starting fresh with zero prior skills? No problem — click Continue and we will build your baseline from day one.
                  </div>
                ) : (
                  skills.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white border border-stone-200"
                    >
                      <span className="font-semibold text-sm text-slate-900">{s.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-[#F2F0EB] p-0.5 rounded-md text-[11px] font-medium">
                          {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => handleUpdateSkillLevel(idx, lvl)}
                              className={`px-2 py-0.5 rounded transition-colors ${
                                s.level === lvl
                                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                                  : 'text-stone-500 hover:text-slate-800'
                              }`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(idx)}
                          className="text-stone-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-sm text-stone-600">
                Choose a target career or select <strong className="text-slate-900">"I'm not sure yet"</strong> to run Pathora AI Career Discovery immediately.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CAREER_OPTIONS.map((role) => {
                  const isSelected = targetCareer === role;
                  const isUnsure = role === "I'm not sure yet";
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTargetCareer(role)}
                      className={`px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/70 text-slate-900 font-semibold'
                          : isUnsure
                          ? 'border-dashed border-stone-300 bg-[#FAF9F6] text-slate-800 font-medium hover:border-blue-400 sm:col-span-2'
                          : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      <span className="text-sm">{role}</span>
                      {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5 animate-fadeIn">
              <p className="text-sm text-stone-600">
                Set realistic time boundaries. Today's Mission strictly respects your daily minutes so your plan stays sustainable.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#F8F7F4] border border-stone-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700">Daily Study Capacity</label>
                    <span className="text-xs font-mono font-semibold text-blue-700 bg-white px-2 py-0.5 rounded border border-stone-200 tabular-nums">
                      {dailyHours}h / day
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="6"
                    step="0.5"
                    value={dailyHours}
                    onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <p className="text-[11px] text-stone-500 mt-1.5">
                    {dailyHours <= 1.5 ? 'Ideal during busy exam schedules.' : dailyHours <= 3 ? 'Balanced steady progress.' : 'Intensive sprint pace.'}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-[#F8F7F4] border border-stone-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700">Weekly Commitment</label>
                    <span className="text-xs font-mono font-semibold text-blue-700 bg-white px-2 py-0.5 rounded border border-stone-200 tabular-nums">
                      {weeklyHours}h / wk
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
                  <p className="text-[11px] text-stone-500 mt-1.5">
                    Used to scope weekly modules in your roadmap.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Target Preparation Timeline
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { value: '1 month', title: '1 Month', sub: 'Focused sprint' },
                    { value: '3 months', title: '3 Months', sub: 'Standard ramp' },
                    { value: '6 months', title: '6 Months', sub: 'Deep mastery' }
                  ].map((tl) => {
                    const active = targetTimeline === tl.value;
                    return (
                      <button
                        key={tl.value}
                        type="button"
                        onClick={() => setTargetTimeline(tl.value)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                            : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        <div className="text-xs font-bold">{tl.title}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">{tl.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {submitError && (
          <div className="mx-6 mb-2 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {submitError}
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-200 bg-[#FAF9F6] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 text-xs font-semibold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <span className="text-[11px] text-stone-400">Your inputs stay private</span>
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {targetCareer === "I'm not sure yet" ? 'Discover My Career Matches' : 'Build My Career Plan'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
