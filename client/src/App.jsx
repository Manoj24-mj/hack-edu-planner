import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { api } from './api.js';

import BrandMark from './components/BrandMark.jsx';
import Sidebar from './components/Sidebar.jsx';
import AuthModal from './components/AuthModal.jsx';
import OnboardingModal from './components/OnboardingModal.jsx';

import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CareerDiscoveryPage from './pages/CareerDiscoveryPage.jsx';
import SkillGapPage from './pages/SkillGapPage.jsx';
import RoadmapPage from './pages/RoadmapPage.jsx';
import MissionsPage from './pages/MissionsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import MentorPage from './pages/MentorPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [currentTab, setCurrentTab] = useState('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [isLiveAI, setIsLiveAI] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const health = await api.getHealth();
        if (health && typeof health.isLiveAI === 'boolean') {
          setIsLiveAI(health.isLiveAI);
        }
      } catch {}

      const cachedUser = api.getCurrentUser();
      if (cachedUser) {
        setUser(cachedUser);
        try {
          const profRes = await api.getProfile();
          if (profRes?.user) {
            setUser(profRes.user);
            api.setCurrentUser(profRes.user);
          }
          if (profRes?.profile) {
            setProfile(profRes.profile);
          }
          setCurrentTab('dashboard');
        } catch (err) {
          // If token is invalid/expired, sign out cleanly
          api.logout();
          setUser(null);
          setProfile(null);
          setCurrentTab('landing');
        }
      }
    };
    bootstrap();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = async (authedUser, isNewRegistration = false) => {
    setUser(authedUser);
    showToast(`Signed in as ${authedUser.name}`);
    try {
      const profRes = await api.getProfile();
      if (profRes?.profile) {
        setProfile(profRes.profile);
        setCurrentTab('dashboard');
      } else {
        setCurrentTab('dashboard');
        if (isNewRegistration || !profRes?.hasCompletedOnboarding) {
          setOnboardingModalOpen(true);
        }
      }
    } catch {
      setCurrentTab('dashboard');
    }
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setProfile(null);
    setCurrentTab('landing');
    showToast('Signed out cleanly.');
  };

  const handleOnboardingCompleted = (newProfile, updatedUser, isUnsure) => {
    if (newProfile) setProfile(newProfile);
    if (updatedUser) setUser(updatedUser);
    setRefreshKey((k) => k + 1);
    if (isUnsure) {
      showToast('Profile saved. Explore your recommended career matches.');
      setCurrentTab('discovery');
    } else {
      showToast('Profile saved and roadmap calibrated.');
      setCurrentTab('dashboard');
    }
  };

  const handleNavigate = (tab) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAppView = Boolean(user && currentTab !== 'landing');

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex flex-col">
      {/* Subtle Editorial Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-700 animate-fadeIn">
          {toastMessage}
        </div>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authInitialMode}
        onSuccess={handleAuthSuccess}
      />

      <OnboardingModal
        isOpen={onboardingModalOpen}
        onClose={() => setOnboardingModalOpen(false)}
        onCompleted={handleOnboardingCompleted}
        existingProfile={profile}
        user={user}
      />

      {!isAppView ? (
        <LandingPage
          user={user}
          onOpenAuth={handleOpenAuth}
          onNavigate={handleNavigate}
        />
      ) : (
        <div className="flex h-screen overflow-hidden bg-[#F8F7F4]">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block shrink-0">
            <Sidebar
              currentTab={currentTab}
              onSelectTab={handleNavigate}
              user={user}
              profile={profile}
              onLogout={handleLogout}
              onEditProfile={() => setOnboardingModalOpen(true)}
              isLiveAI={isLiveAI}
            />
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative w-64 bg-white z-10 flex flex-col h-full shadow-xl">
                <div className="px-4 h-16 flex items-center justify-between border-b border-stone-200">
                  <BrandMark size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 text-stone-500 hover:text-slate-900"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">
                  <Sidebar
                    currentTab={currentTab}
                    onSelectTab={handleNavigate}
                    user={user}
                    profile={profile}
                    onLogout={handleLogout}
                    onEditProfile={() => {
                      setMobileMenuOpen(false);
                      setOnboardingModalOpen(true);
                    }}
                    isLiveAI={isLiveAI}
                    inDrawer={true}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            {/* Mobile Top Header */}
            <header className="lg:hidden px-4 h-14 bg-white border-b border-stone-200 flex items-center justify-between sticky top-0 z-30">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="p-1.5 text-slate-700 hover:bg-stone-100 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              <BrandMark size="sm" />
              <div className="w-7 h-7 rounded-md bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </header>

            <main className="flex-1">
              {currentTab === 'dashboard' && (
                <DashboardPage
                  user={user}
                  onNavigate={handleNavigate}
                  onOpenOnboarding={() => setOnboardingModalOpen(true)}
                  refreshKey={refreshKey}
                />
              )}
              {currentTab === 'discovery' && (
                <CareerDiscoveryPage
                  onNavigate={handleNavigate}
                  onProfileUpdated={(p) => setProfile(p)}
                />
              )}
              {currentTab === 'skill-gap' && (
                <SkillGapPage
                  onNavigate={handleNavigate}
                  onProfileUpdated={(p) => setProfile(p)}
                />
              )}
              {currentTab === 'roadmap' && <RoadmapPage />}
              {currentTab === 'mission' && (
                <MissionsPage onNavigate={handleNavigate} />
              )}
              {currentTab === 'projects' && <ProjectsPage />}
              {currentTab === 'progress' && (
                <ProgressPage onNavigate={handleNavigate} />
              )}
              {currentTab === 'mentor' && (
                <MentorPage user={user} isLiveAI={isLiveAI} />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
