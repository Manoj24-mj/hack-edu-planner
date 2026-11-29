import React from 'react';
import {
  Compass,
  LayoutDashboard,
  Target,
  Zap,
  Map,
  FolderGit2,
  TrendingUp,
  MessageSquare,
  LogOut,
  SlidersHorizontal,
  BookOpen,
  Plug,
  Settings
} from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Sidebar({
  currentTab,
  onSelectTab,
  user,
  profile,
  onLogout,
  onEditProfile,
  onOpenAccount,
  isLiveAI = false,
  inDrawer = false
}) {
  const primaryNav = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'mission', label: "Today's Mission", icon: Zap, tag: 'Daily' },
    { id: 'discovery', label: 'Career Discovery', icon: Compass },
    { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Target },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
    { id: 'learning-hub', label: 'Learning Hub', icon: BookOpen, tag: 'Hub' },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'mentor', label: 'AI Career Mentor', icon: MessageSquare },
    { id: 'integrations', label: 'Integrations', icon: Plug }
  ];

  return (
    <aside
      className={`w-64 bg-white border-r border-stone-200 flex flex-col shrink-0 text-slate-700 ${
        inDrawer ? 'h-full' : 'h-screen sticky top-0'
      }`}
    >
      {/* Wordmark Header */}
      {!inDrawer && (
        <div className="px-5 h-16 border-b border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="text-left focus:outline-none"
          >
            <BrandMark size="sm" showSub={true} />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        <div className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest px-3 mb-2.5">
          Workspace
        </div>

        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors ${
                isActive
                  ? 'bg-[#F2F0EB] text-slate-900 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-slate-900 font-medium'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-blue-600' : 'text-stone-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.tag && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-50 text-blue-700 border border-blue-200/70'
                  }`}
                >
                  {item.tag}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Transparent AI Engine Status */}
      <div className="px-4 py-2.5 mx-3 mb-3 rounded-lg bg-[#F8F7F4] border border-stone-200/90">
        <div className="flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isLiveAI ? 'bg-emerald-500' : 'bg-blue-600'
              }`}
            />
            <span className="font-semibold text-slate-800">
              {isLiveAI ? 'Gemini 2.0 Live' : 'Demo Mode'}
            </span>
          </div>
          <span className="font-mono text-[10px] text-stone-500">
            {isLiveAI ? 'API' : 'Engine'}
          </span>
        </div>
        {!isLiveAI && (
          <p className="text-[10px] text-stone-500 mt-1 leading-snug">
            Career-specific adaptive data active. Add <code className="font-mono text-slate-700">GEMINI_API_KEY</code> for live LLM.
          </p>
        )}
      </div>

      {/* User Footer with Edit Profile & Logout */}
      <div className="p-3.5 border-t border-stone-200 bg-[#FAF9F6]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.name || 'Student'}
              </p>
              <p className="text-[11px] text-stone-500 truncate">
                {profile?.targetCareer && profile.targetCareer !== "I'm not sure yet"
                  ? profile.targetCareer
                  : 'Exploring paths'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenAccount && (
              <button
                type="button"
                onClick={onOpenAccount}
                title="Account Settings & Data Privacy"
                className="p-1.5 text-stone-400 hover:text-slate-900 hover:bg-stone-200/60 rounded-md transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            )}
            {onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                title="Edit onboarding profile"
                className="p-1.5 text-stone-400 hover:text-slate-900 hover:bg-stone-200/60 rounded-md transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-stone-200/70 flex items-center gap-2.5 text-[10px] text-stone-400">
          {[
            { label: 'Home', href: '/' },
            { label: 'FAQ', href: '/faq' },
            { label: 'Privacy', href: '/privacy' },
            { label: 'AI Trust', href: '/ai-disclaimer' }
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('pathora:navigate', { detail: { path: link.href } }));
              }}
              className="hover:text-slate-700 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
