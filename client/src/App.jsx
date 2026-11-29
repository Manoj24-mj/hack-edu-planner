import React, { useState, useEffect, useCallback } from 'react';
import { Menu, X, Lock, ArrowRight } from 'lucide-react';
import { api } from './api.js';

import BrandMark from './components/BrandMark.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Sidebar from './components/Sidebar.jsx';
import AuthModal from './components/AuthModal.jsx';
import OnboardingModal from './components/OnboardingModal.jsx';
import AccountModal from './components/AccountModal.jsx';

import LandingPage from './pages/LandingPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import AiDisclaimerPage from './pages/AiDisclaimerPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

import DashboardPage from './pages/DashboardPage.jsx';
import CareerDiscoveryPage from './pages/CareerDiscoveryPage.jsx';
import SkillGapPage from './pages/SkillGapPage.jsx';
import RoadmapPage from './pages/RoadmapPage.jsx';
import MissionsPage from './pages/MissionsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import MentorPage from './pages/MentorPage.jsx';
import LearningHubPage from './pages/LearningHubPage.jsx';
import IntegrationsPage from './pages/IntegrationsPage.jsx';

const TAB_TO_PATH = {
  landing: '/',
  dashboard: '/app/dashboard',
  discovery: '/app/discovery',
  'skill-gap': '/app/skill-gap',
  roadmap: '/app/roadmap',
  'learning-hub': '/app/learning-hub',
  mission: '/app/mission',
  projects: '/app/projects',
  progress: '/app/progress',
  mentor: '/app/mentor',
  integrations: '/app/integrations'
};

const PATH_TO_TAB = {
  '/app': 'dashboard',
  '/app/dashboard': 'dashboard',
  '/app/discovery': 'discovery',
  '/app/skill-gap': 'skill-gap',
  '/app/roadmap': 'roadmap',
  '/app/learning-hub': 'learning-hub',
  '/app/mission': 'mission',
  '/app/projects': 'projects',
  '/app/progress': 'progress',
  '/app/mentor': 'mentor',
  '/app/integrations': 'integrations'
};

const PUBLIC_PATHS = new Set([
  '/',
  '/about',
  '/privacy',
  '/terms',
  '/ai-disclaimer',
  '/faq',
  '/contact'
]);

const ROUTE_META = {
  '/': {
    title: 'PATHORA — AI Career Navigator | Your potential. A clearer path.',
    description:
      'PATHORA AI turns your current skills, degree background, and weekly availability into career comparisons, skill-gap diagnostics, realistic learning roadmaps, and daily engineering missions.',
    robots: 'index, follow'
  },
  '/about': {
    title: 'About PATHORA — AI Career Navigator',
    description:
      'Learn how PATHORA helps students compare 10 engineering tracks, diagnose skill gaps honestly, and turn weekly study hours into daily progress.',
    robots: 'index, follow'
  },
  '/privacy': {
    title: 'Privacy Policy | PATHORA AI',
    description:
      'Transparent Privacy Policy detailing how PATHORA handles user profiles, Gemini API processing, JWT sessions, and data isolation.',
    robots: 'index, follow'
  },
  '/terms': {
    title: 'Terms & Conditions | PATHORA AI',
    description:
      'Terms and conditions for using PATHORA AI Career Navigator for educational planning and learning roadmaps.',
    robots: 'index, follow'
  },
  '/ai-disclaimer': {
    title: 'AI Transparency & Disclaimer | PATHORA AI',
    description:
      'How PATHORA combines Google Gemini 2.0 Flash with deterministic Adaptive Career Engine rubrics and advisory AI limitations.',
    robots: 'index, follow'
  },
  '/faq': {
    title: 'Frequently Asked Questions | PATHORA AI',
    description:
      'Answers about PATHORA career matching, readiness scoring, Gemini fallback architecture, and user security.',
    robots: 'index, follow'
  },
  '/contact': {
    title: 'Contact & Feedback | PATHORA AI',
    description:
      'Send bug reports, product feedback, educator inquiries, or privacy data requests to PATHORA.',
    robots: 'index, follow'
  },
  '/app/dashboard': { title: 'Dashboard | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/discovery': { title: 'Career Discovery | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/skill-gap': { title: 'Skill Gap Analysis | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/roadmap': { title: 'Learning Roadmap | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/learning-hub': { title: 'Learning Hub & Ecosystem | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/mission': { title: "Today's AI Mission | PATHORA AI", robots: 'noindex, nofollow' },
  '/app/projects': { title: 'Portfolio Projects | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/progress': { title: 'Progress Analytics | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/mentor': { title: 'AI Career Mentor | PATHORA AI', robots: 'noindex, nofollow' },
  '/app/integrations': { title: 'Connected Integrations | PATHORA AI', robots: 'noindex, nofollow' },
  '404': {
    title: 'Page Not Found | PATHORA AI',
    description: 'The requested page could not be found on PATHORA AI.',
    robots: 'noindex, nofollow'
  }
};

function normalizePath(rawPath) {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned || '/';
}

function updateMetaTag(selector, attrName, attrValue, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function updateCanonical(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));
  const [pendingAppPath, setPendingAppPath] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [isLiveAI, setIsLiveAI] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const navigatePath = useCallback((targetPath, anchorId = null) => {
    const clean = normalizePath(targetPath);
    if (normalizePath(window.location.pathname) !== clean) {
      window.history.pushState({}, '', clean);
    }
    setPathname(clean);
    setMobileMenuOpen(false);

    if (anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleNavigate = useCallback(
    (tab, anchorId = null) => {
      const target = TAB_TO_PATH[tab] || '/app/dashboard';
      navigatePath(target, anchorId);
    },
    [navigatePath]
  );

  // Sync browser back/forward navigation & custom navigation events
  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
      setMobileMenuOpen(false);
    };
    const onCustomNav = (e) => {
      if (e.detail && e.detail.path) {
        navigatePath(e.detail.path, e.detail.anchorId || null);
      }
    };
    const onUnauthorized = () => {
      setUser(null);
      setProfile(null);
      setOnboardingModalOpen(false);
      setToastMessage('Your session expired. Please sign in again.');
      setTimeout(() => setToastMessage(null), 3500);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('pathora:navigate', onCustomNav);
    window.addEventListener('pathora:unauthorized', onUnauthorized);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pathora:navigate', onCustomNav);
      window.removeEventListener('pathora:unauthorized', onUnauthorized);
    };
  }, [navigatePath]);

  // Synchronize document title, robots directives, OG tags, and canonical URL per route
  useEffect(() => {
    const isKnownPublic = PUBLIC_PATHS.has(pathname);
    const appTab = PATH_TO_TAB[pathname];
    const metaKey = isKnownPublic
      ? pathname
      : appTab
        ? TAB_TO_PATH[appTab]
        : '404';

    const meta = ROUTE_META[metaKey] || ROUTE_META['404'];
    const desc =
      meta.description ||
      'PATHORA AI Career Navigator personalized learning workspace.';

    document.title = meta.title;
    updateMetaTag('meta[name="description"]', 'name', 'description', desc);
    updateMetaTag('meta[name="robots"]', 'name', 'robots', meta.robots || 'index, follow');
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
    updateMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
    updateCanonical(`${window.location.origin}${pathname === '/' ? '/' : pathname}`);
  }, [pathname]);

  // Initial health & JWT session bootstrap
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
        } catch {
          api.logout();
          setUser(null);
          setProfile(null);
        }
      }
    };
    bootstrap();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleOpenAuth = (mode = 'login', nextAppPath = null) => {
    if (nextAppPath) setPendingAppPath(nextAppPath);
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = async (authedUser, isNewRegistration = false) => {
    setUser(authedUser);
    showToast(`Signed in as ${authedUser.name}`);
    const fallbackPath = pendingAppPath || (PATH_TO_TAB[pathname] ? pathname : '/app/dashboard');
    setPendingAppPath(null);

    try {
      const profRes = await api.getProfile();
      if (profRes?.profile) {
        setProfile(profRes.profile);
        navigatePath(fallbackPath === '/app' ? '/app/dashboard' : fallbackPath);
      } else {
        navigatePath('/app/dashboard');
        if (isNewRegistration || !profRes?.hasCompletedOnboarding) {
          setOnboardingModalOpen(true);
        }
      }
    } catch {
      navigatePath('/app/dashboard');
    }
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setProfile(null);
    navigatePath('/');
    showToast('Signed out cleanly.');
  };

  const handleAccountDeleted = () => {
    setUser(null);
    setProfile(null);
    navigatePath('/');
    showToast('Your account and all associated personal data have been permanently deleted.');
  };

  const handleOnboardingCompleted = (newProfile, updatedUser, isUnsure) => {
    if (newProfile) setProfile(newProfile);
    if (updatedUser) setUser(updatedUser);
    setRefreshKey((k) => k + 1);
    if (isUnsure) {
      showToast('Profile saved. Explore your recommended career matches.');
      navigatePath('/app/discovery');
    } else {
      showToast('Profile saved and roadmap calibrated.');
      navigatePath('/app/dashboard');
    }
  };

  const rawAppTab = PATH_TO_TAB[pathname];
  const currentTab = rawAppTab || (PUBLIC_PATHS.has(pathname) ? 'landing' : '404');
  const isKnownPublic = PUBLIC_PATHS.has(pathname);
  const isAppRoute = Boolean(rawAppTab);
  const isUnknownRoute = !isKnownPublic && !isAppRoute;

  const renderPublicOrGateView = () => {
    if (isUnknownRoute) {
      return (
        <NotFoundPage
          user={user}
          onOpenAuth={handleOpenAuth}
          onNavigate={handleNavigate}
          onNavigatePath={navigatePath}
        />
      );
    }

    if (isAppRoute && !user) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex flex-col">
          <Navbar
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
          <main className="flex-1 flex items-center justify-center px-4 py-16">
            <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl p-8 text-center space-y-5">
              <div className="w-11 h-11 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-slate-900">Sign in to open your workspace</h1>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Career discovery, roadmaps, and AI mentor sessions are private to your account. Sign in, register free, or try the live demo workspace.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenAuth('login', pathname)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  <span>Sign In / Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAuth('register', pathname)}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-stone-100 text-slate-800 border border-stone-200 text-xs font-semibold transition-colors"
                >
                  Create Free Account
                </button>
              </div>
            </div>
          </main>
          <Footer onNavigatePath={navigatePath} />
        </div>
      );
    }

    switch (pathname) {
      case '/about':
        return (
          <AboutPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      case '/privacy':
        return (
          <PrivacyPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      case '/terms':
        return (
          <TermsPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      case '/ai-disclaimer':
        return (
          <AiDisclaimerPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      case '/faq':
        return (
          <FaqPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      case '/contact':
        return (
          <ContactPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
      default:
        return (
          <LandingPage
            user={user}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
            onNavigatePath={navigatePath}
          />
        );
    }
  };

  const showWorkspace = Boolean(user && isAppRoute);

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex flex-col">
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

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user}
        profile={profile}
        onAccountDeleted={handleAccountDeleted}
      />

      {!showWorkspace ? (
        renderPublicOrGateView()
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
              onOpenAccount={() => setAccountModalOpen(true)}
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
                    onOpenAccount={() => {
                      setMobileMenuOpen(false);
                      setAccountModalOpen(true);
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
              {currentTab === 'roadmap' && (
                <RoadmapPage
                  onNavigate={handleNavigate}
                  onProfileUpdated={(p) => setProfile(p)}
                />
              )}
              {currentTab === 'learning-hub' && <LearningHubPage />}
              {currentTab === 'mission' && <MissionsPage onNavigate={handleNavigate} />}
              {currentTab === 'projects' && <ProjectsPage />}
              {currentTab === 'progress' && <ProgressPage onNavigate={handleNavigate} />}
              {currentTab === 'mentor' && <MentorPage user={user} isLiveAI={isLiveAI} />}
              {currentTab === 'integrations' && <IntegrationsPage />}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
