'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, BookOpen, Braces, Check, ChevronDown, ChevronRight, CircleHelp, Clock, Code2, FolderKanban, LayoutDashboard, Loader2, LogIn, LogOut, Menu, MessageSquare, MonitorPlay, MousePointerClick, Search, ShieldCheck, Sliders, Sparkles, User, Wand2, X, Box, PanelsTopLeft, Smartphone, Hammer } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { curriculum } from '../app/curriculum';
import { lessons, normalizeSavedIds, type Lesson } from '@/lib/lessons';
import { CURATED_LESSON_IDS, getCuratedReleasedSubjectById, type VisualizerTabRef } from '@/lib/subjects';
import { trackLabVisit } from '../app/student-store';
import { VistraLogo } from './VistraLogo';
import { GUEST_AUTH_CHANNEL, GuestLoginPrompt } from './GuestLoginPrompt';
import {
  fetchWorkspaceProgress,
  resolvePutCompletion,
  shouldPersistWorkspaceProgress,
  type WorkspaceSyncErrorSource,
  type WorkspaceSyncStatus,
} from '@/lib/workspace-sync';
import { comparisons, buildExamples, type BuildExample } from '../app/learning-tools';

const VisualizerSuite = dynamic(() => import('./VisualizerSuite').then(module => module.VisualizerSuite), { loading: () => <p role="status">Loading visualizer…</p> });
const PracticeStudio = dynamic(() => import('./PracticeStudio').then(module => module.PracticeStudio), { loading: () => <p role="status">Loading practice studio…</p> });
const PlaygroundStudio = dynamic(() => import('./PlaygroundStudio').then(module => module.PlaygroundStudio), { loading: () => <p role="status">Loading playground…</p> });
const ConceptExperience = dynamic(() => import('./ConceptExperience').then(module => module.ConceptExperience), { loading: () => <p role="status">Loading concept…</p> });
const HomepageExperience = dynamic(() => import('./HomepageExperience').then(module => module.HomepageExperience), { loading: () => <p role="status">Loading overview…</p> });
const ComparisonLibrary = dynamic(() => import('./LearningTools').then(module => module.ComparisonLibrary));
const PredictDiscover = dynamic(() => import('./LearningTools').then(module => module.PredictDiscover));
const BuildExampleLibrary = dynamic(() => import('./LearningTools').then(module => module.BuildExampleLibrary));
const HtmlPlaygroundLab = dynamic(() => import('./ExploreLabs').then(module => module.HtmlPlaygroundLab), { loading: () => <p role="status">Loading HTML Playground…</p> });
const CssPropertiesExplorer = dynamic(() => import('./ExploreLabs').then(module => module.CssPropertiesExplorer), { loading: () => <p role="status">Loading CSS Playground…</p> });
const TransformAnimationLab = dynamic(() => import('./ExploreLabs').then(module => module.TransformAnimationLab), { loading: () => <p role="status">Loading Transform Lab…</p> });
const CssVisualDebugger = dynamic(() => import('./CssVisualDebugger').then(module => module.CssVisualDebugger), { loading: () => <p role="status">Loading Visual Debugger…</p> });
const StudentWorkspace = dynamic(() => import('./StudentWorkspace').then(module => module.StudentWorkspace), { loading: () => <p role="status">Loading workspace…</p> });
const SubjectExplorer = dynamic(() => import('./SubjectExplorer').then(module => module.SubjectExplorer), { loading: () => <p role="status">Loading subject…</p> });
const VisualLabsHub = dynamic(() => import('./VisualLabsHub').then(module => module.VisualLabsHub), { loading: () => <p role="status">Loading Visual Labs…</p> });
const FeedbackModal = dynamic(() => import('./FeedbackWidget').then(module => module.FeedbackModal));

export interface AuthenticatedUserView {
  id: string;
  name: string;
  email: string;
  role: string;
}

function persistBrowserState(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {/* Storage may be disabled or full; keep the in-memory session usable. */ } }

export function VistraAppShell({ currentUser }: { currentUser: AuthenticatedUserView | null }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Overview');
  const [activeSubjectId, setActiveSubjectId] = useState<string>('web-development');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [labsExpanded, setLabsExpanded] = useState(false);
  const [playgroundStarter, setPlaygroundStarter] = useState<BuildExample | undefined>(undefined);
  const [activeLesson, setActiveLesson] = useState(lessons[0].id);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showConceptIndex, setShowConceptIndex] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [completed] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [progressHydrated, setProgressHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<WorkspaceSyncStatus>('loading');
  const [syncErrorSource, setSyncErrorSource] = useState<WorkspaceSyncErrorSource>(null);
  const [loadAttemptNonce, setLoadAttemptNonce] = useState(0);
  const [saveAttemptNonce, setSaveAttemptNonce] = useState(0);
  const topbarSearchRef = useRef<HTMLInputElement>(null);
  const learnSearchRef = useRef<HTMLInputElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const feedbackBtnRef = useRef<HTMLButtonElement>(null);
  const helpBtnRef = useRef<HTMLButtonElement>(null);
  const helpCloseRef = useRef<HTMLButtonElement>(null);
  const helpCardRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const progressRevisionRef = useRef(0);
  const savedRevisionRef = useRef(0);

  const userInitial = currentUser
    ? (currentUser.name.trim()[0] || currentUser.email[0] || 'V').toUpperCase()
    : 'G';

  const trapModalTab = (e: React.KeyboardEvent, container: HTMLElement | null) => {
    if (e.key !== 'Tab' || !container) return;
    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  useEffect(() => {
    if (!currentUser) {
      return;
    }

    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(GUEST_AUTH_CHANNEL);
      channel.postMessage({ type: 'authenticated' });
      channel.close();
    }

    let cancelled = false;
    let retryTimer: number | undefined;
    const maxRetries = 2;

    setSyncStatus('loading');
    setSyncErrorSource(null);

    const hydrateWorkspace = async (attempt: number) => {
      const result = await fetchWorkspaceProgress(fetch, normalizeSavedIds);
      if (cancelled) return;

      if (result.ok) {
        if (progressRevisionRef.current === 0) {
          setFavorites(result.favorites);
          setRecent(result.recent);
        }
        setProgressHydrated(true);
        if (progressRevisionRef.current > savedRevisionRef.current) {
          setSyncStatus('saving');
        } else {
          setSyncStatus('saved');
        }
        setSyncErrorSource(null);
        return;
      }

      if (result.retryable && attempt < maxRetries) {
        const delayMs = 2000 * (attempt + 1);
        retryTimer = window.setTimeout(() => {
          void hydrateWorkspace(attempt + 1);
        }, delayMs);
        return;
      }

      setSyncStatus('error');
      setSyncErrorSource('load');
    };

    void hydrateWorkspace(0);

    return () => {
      cancelled = true;
      if (retryTimer !== undefined) {
        window.clearTimeout(retryTimer);
      }
    };
  }, [currentUser, loadAttemptNonce]);

  useEffect(() => {
    if (
      !shouldPersistWorkspaceProgress({
        authenticated: Boolean(currentUser),
        hydrated: progressHydrated,
        revision: progressRevisionRef.current,
        savedRevision: savedRevisionRef.current,
      })
    ) {
      return;
    }

    let cancelled = false;
    const targetRevision = progressRevisionRef.current;
    setSyncStatus('saving');
    setSyncErrorSource(null);

    const timer = window.setTimeout(() => {
      fetch('/api/workspace', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          favorites,
          recent,
          completed,
          lastLesson: activeLesson,
          lastTab: activeTab,
        }),
      })
        .then(async (res) => {
          let payloadOk = false;
          if (res.ok) {
            try {
              const json = (await res.json()) as { ok?: unknown };
              payloadOk = json?.ok === true;
            } catch {
              payloadOk = false;
            }
          }
          if (cancelled) return;
          const resolution = resolvePutCompletion({
            ok: res.ok && payloadOk,
            targetRevision,
            latestRevision: progressRevisionRef.current,
            currentSavedRevision: savedRevisionRef.current,
          });
          savedRevisionRef.current = resolution.nextSavedRevision;
          setSyncStatus(resolution.nextStatus);
          setSyncErrorSource(resolution.nextErrorSource);
        })
        .catch(() => {
          if (cancelled) return;
          const resolution = resolvePutCompletion({
            ok: false,
            targetRevision,
            latestRevision: progressRevisionRef.current,
            currentSavedRevision: savedRevisionRef.current,
          });
          savedRevisionRef.current = resolution.nextSavedRevision;
          setSyncStatus(resolution.nextStatus);
          setSyncErrorSource(resolution.nextErrorSource);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [currentUser, progressHydrated, favorites, recent, completed, activeLesson, activeTab, saveAttemptNonce]);

  const handleRetryWorkspaceSync = useCallback(() => {
    if (!currentUser) return;
    if (syncErrorSource === 'load' && !progressHydrated) {
      setLoadAttemptNonce((n) => n + 1);
      return;
    }
    setSaveAttemptNonce((n) => n + 1);
  }, [currentUser, syncErrorSource, progressHydrated]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        const target = activeTab === 'Learn' && learnSearchRef.current ? learnSearchRef.current : topbarSearchRef.current;
        if (target) {
          target.focus();
          target.select();
        }
      } else if (event.key === 'Escape') {
        if (showAccountMenu) {
          setShowAccountMenu(false);
        } else if (showHelp) {
          setShowHelp(false);
          window.requestAnimationFrame(() => helpBtnRef.current?.focus());
        } else if (showMobileNav) {
          setShowMobileNav(false);
          window.requestAnimationFrame(() => menuToggleRef.current?.focus());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, showAccountMenu, showHelp, showMobileNav]);

  useEffect(() => {
    if (!showAccountMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showAccountMenu]);

  useEffect(() => {
    if (showHelp) {
      helpCloseRef.current?.focus();
    }
  }, [showHelp]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/login');
      router.refresh();
    }
  };

  const lesson = lessons.find(l => l.id === activeLesson) ?? lessons[0];
  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return lessons.filter((l) => CURATED_LESSON_IDS.has(l.id));
    }
    return lessons.filter((l) => `${l.title} ${l.group} ${l.description}`.toLowerCase().includes(q));
  }, [query]);
  const exploreNav = [
    { name: 'Overview', label: 'Overview', icon: LayoutDashboard },
  ];
  const labNav = [
    { name: 'HTML Playground', label: 'HTML Playground', icon: Code2 },
    { name: 'CSS Playground', label: 'CSS Playground', icon: Sliders },
    { name: 'Flexbox lab', label: 'Flexbox', icon: Braces },
    { name: 'Grid lab', label: 'Grid', icon: MonitorPlay },
    { name: 'Positioning', label: 'Positioning', icon: PanelsTopLeft },
    { name: 'Box model', label: 'Box Model', icon: Box },
    { name: 'Responsive', label: 'Responsive Design', icon: Smartphone },
    { name: 'Transform & Animation Lab', label: 'Transform & Animations', icon: Wand2 },
    { name: 'Playground', label: 'Code Playground', icon: Code2 },
    { name: 'Visual Debugger', label: 'CSS Visual Debugger', icon: MousePointerClick },
  ];
  const workspaceNav = [
    { name: 'Saved Experiments', label: 'Saved Experiments', icon: FolderKanban },
    { name: 'Recent Activity', label: 'Recent Activity', icon: Clock },
  ];
  const hiddenNav = [{ name: 'Visual Labs', label: 'Visual Labs', icon: Sparkles }, { name: 'Learn', label: 'Concepts', icon: BookOpen }, { name: 'Compare', label: 'Compare', icon: PanelsTopLeft }, { name: 'Predict', label: 'Predict', icon: Sparkles }, { name: 'Examples', label: 'Examples', icon: Hammer }, { name: 'Build & Experiment', label: 'Build & Experiment', icon: Hammer }, { name: 'Practice', label: 'Practice Studio', icon: Sparkles }];
  const allNavItems = [...exploreNav, ...labNav, ...workspaceNav, ...hiddenNav];
  const activeSubject = getCuratedReleasedSubjectById(activeSubjectId);
  const activeCourse = selectedCourseId
    ? activeSubject?.courses.find((c) => c.id === selectedCourseId)
    : undefined;
  const activeTabLabel =
    activeTab === 'Subject'
      ? (activeCourse?.title ?? activeSubject?.title ?? 'Web Development')
      : (allNavItems.find(item => item.name === activeTab)?.label ?? activeTab);
  const openSubject = (subjectId: string, courseId: string | null = null) => {
    setActiveSubjectId(subjectId);
    setSelectedCourseId(courseId);
    setActiveTab('Subject');
    setShowMobileNav(false);
  };
  useEffect(() => {
    trackLabVisit(activeTab);
  }, [activeTab]);
  const selectLesson = (id: string, options?: { focusMode?: boolean }) => {
    progressRevisionRef.current += 1;
    setActiveLesson(id);
    setActiveTab('Learn');
    setShowMobileNav(false);
    if (options?.focusMode) {
      setShowConceptIndex(false);
    }
    setRecent(previous => {
      const next = [id, ...previous.filter(item => item !== id)].slice(0, 6);
      if (currentUser) persistBrowserState('webcraft:recent', next);
      return next;
    });
  };
  const toggleFavorite = (id: string) => { progressRevisionRef.current += 1; setFavorites(previous => { const next = previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]; if (currentUser) persistBrowserState('webcraft:favorites', next); return next; }); };

  return <div className="app-shell">
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <aside className={`sidebar ${showMobileNav ? 'sidebar-open' : ''}`} aria-label="Primary navigation">
      <div className="sidebar-header">
        <div className="brand"><button type="button" className="brand-button" onClick={() => { setActiveTab('Overview'); setShowMobileNav(false) }} aria-label="Vistra home"><VistraLogo variant="full" size={32} decorative /></button><button className="mobile-close" onClick={() => setShowMobileNav(false)} aria-label="Close menu"><X size={18} /></button></div>
      </div>
      <div className="sidebar-top">
        <nav className="side-nav" aria-label="Primary">
          {exploreNav.map(item => <button key={item.name} aria-current={activeTab === item.name ? 'page' : undefined} className={`nav-item ${activeTab === item.name ? 'active' : ''}`} onClick={() => { setActiveTab(item.name); setShowMobileNav(false) }}><item.icon size={15} /><span>{item.label}</span></button>)}
        </nav>

        <div className="sidebar-labs-group">
          <div className="sidebar-labs-row">
            <button
              type="button"
              aria-current={activeTab === 'Visual Labs' ? 'page' : undefined}
              className={`nav-item sidebar-labs-trigger ${activeTab === 'Visual Labs' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('Visual Labs');
                setLabsExpanded(true);
                setShowMobileNav(false);
              }}
            >
              <Sparkles size={15} />
              <span>Visual Labs</span>
            </button>
            <button
              type="button"
              className="sidebar-chevron-btn"
              aria-label={labsExpanded ? 'Collapse Visual Labs list' : 'Expand Visual Labs list'}
              aria-expanded={labsExpanded}
              onClick={() => setLabsExpanded((prev) => !prev)}
            >
              <ChevronDown size={13} className={labsExpanded ? 'is-open' : ''} aria-hidden="true" />
            </button>
          </div>
          <AnimatePresence initial={false}>
            {labsExpanded ? (
              <motion.nav
                key="labs-drawer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="side-nav side-nav-nested"
                aria-label="Visual Labs"
                style={{ overflow: 'hidden' }}
              >
                {labNav.map(item => (
                  <button
                    key={item.name}
                    aria-current={activeTab === item.name ? 'page' : undefined}
                    className={`nav-item ${activeTab === item.name ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.name);
                      setShowMobileNav(false);
                    }}
                  >
                    <item.icon size={14} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="sidebar-section-label">My Workspace</div>
        <nav className="side-nav" aria-label="My Workspace">
          {workspaceNav.map(item => <button key={item.name} aria-current={activeTab === item.name ? 'page' : undefined} className={`nav-item ${activeTab === item.name ? 'active' : ''}`} onClick={() => { setActiveTab(item.name); setShowMobileNav(false) }}><item.icon size={15} /><span>{item.label}</span></button>)}
        </nav>
        {hiddenNav.map(item => <button key={item.name} style={{ display: 'none' }} className={`nav-item ${activeTab === item.name ? 'active' : ''}`} onClick={() => { setActiveTab(item.name); setShowMobileNav(false) }}><item.icon size={15} /><span>{item.name}</span></button>)}
      </div>
      {currentUser ? (
        <div className="sidebar-bottom"><div className="mentor-avatar mentor-avatar--vistra"><VistraLogo variant="icon" size={16} decorative /></div><div className="sidebar-bottom-info"><strong>{currentUser.name}</strong><span>{currentUser.email}</span></div><ChevronDown size={14} className="muted-icon" /></div>
      ) : (
        <Link href="/login" className="sidebar-bottom sidebar-bottom--guest"><div className="mentor-avatar mentor-avatar--vistra"><VistraLogo variant="icon" size={16} decorative /></div><div className="sidebar-bottom-info"><strong>Guest mode</strong><span>Sign in to save progress</span></div><ArrowRight size={14} className="muted-icon" /></Link>
      )}
    </aside>
    {showMobileNav && <button className="scrim" onClick={() => setShowMobileNav(false)} aria-label="Close navigation" />}
    <main id="main-content" tabIndex={-1} className="main-area">
      <header className="topbar"><div className="topbar-left"><button ref={menuToggleRef} className="menu-toggle" onClick={() => setShowMobileNav(true)} aria-label="Open menu" aria-expanded={showMobileNav}><Menu size={20} /></button><button type="button" className="mobile-brand-button" onClick={() => setActiveTab('Overview')} aria-label="Vistra home"><VistraLogo variant="compact" size={24} decorative /></button><button className="breadcrumb" onClick={() => setActiveTab('Overview')}>Explore</button><label className="global-search"><Search size={14} /><input ref={topbarSearchRef} value={query} onFocus={() => setActiveTab('Learn')} onChange={e => { setQuery(e.target.value); setActiveTab('Learn') }} placeholder="Search concepts" aria-label="Search concepts" /><kbd>⌘ K</kbd></label><ChevronRight size={14} /><span className="breadcrumb-current">{activeTabLabel}</span></div><div className="topbar-right">
        {currentUser ? (
          <div
            className={`workspace-sync-pill workspace-sync-pill--${syncStatus}`}
            role="status"
            aria-live="polite"
            data-sync-status={syncStatus}
          >
            {syncStatus === 'loading' || syncStatus === 'saving' ? (
              <Loader2 size={13} className="workspace-sync-spin" aria-hidden="true" />
            ) : syncStatus === 'error' ? (
              <AlertCircle size={13} aria-hidden="true" />
            ) : (
              <Check size={13} aria-hidden="true" />
            )}
            <span>
              {syncStatus === 'loading'
                ? 'Loading progress…'
                : syncStatus === 'saving'
                  ? 'Saving…'
                  : syncStatus === 'error'
                    ? syncErrorSource === 'load'
                      ? "Couldn't load progress"
                      : "Couldn't save progress"
                    : 'Saved'}
            </span>
            {syncStatus === 'error' ? (
              <button
                type="button"
                className="workspace-sync-retry"
                onClick={handleRetryWorkspaceSync}
              >
                Retry
              </button>
            ) : null}
          </div>
        ) : null}
        <button ref={feedbackBtnRef} type="button" className="reset-button" onClick={() => setShowFeedback(true)} aria-label="Send lab feedback"><MessageSquare size={13} /><span>Feedback</span></button><button ref={helpBtnRef} className="help-button" onClick={() => setShowHelp(true)} title="Keyboard shortcuts and help" aria-label="Keyboard shortcuts and help" aria-expanded={showHelp}><CircleHelp size={18} /></button>
        {currentUser ? (
          <div className="account-menu-wrap" ref={accountMenuRef}>
            <button
              type="button"
              className="user-avatar-btn"
              onClick={() => setShowAccountMenu(prev => !prev)}
              aria-label="Account menu"
              aria-expanded={showAccountMenu}
              aria-haspopup="menu"
            >
              <span className="user-avatar" aria-hidden="true">{userInitial}</span>
            </button>
            {showAccountMenu && (
              <div className="account-menu" role="menu" aria-label="User account">
                <div className="account-menu-header">
                  <div className="account-menu-name"><User size={14} aria-hidden="true" /><span>{currentUser.name}</span></div>
                  <div className="account-menu-email">{currentUser.email}</div>
                  <div className="account-menu-role"><ShieldCheck size={12} aria-hidden="true" /><span>{currentUser.role}</span></div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="account-menu-logout"
                  onClick={handleLogout}
                  disabled={signingOut}
                >
                  <LogOut size={14} aria-hidden="true" />
                  <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link href="/login" className="guest-signin-btn">
            <LogIn size={14} aria-hidden="true" />
            <span>Sign in</span>
          </Link>
        )}
      </div></header>
      <div className="content-wrap">
        <MotionConfig reducedMotion="user">
          <motion.div
            key={`${activeTab}-${selectedCourseId ?? ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'Visual Labs' ? <VisualLabsHub onOpenLab={tab => { setActiveTab(tab); setShowMobileNav(false); }} /> : null}
            {activeTab === 'HTML Playground' ? <HtmlPlaygroundLab onOpenCodePlayground={() => setActiveTab('Playground')} /> : null}
        {activeTab === 'CSS Playground' ? <CssPropertiesExplorer /> : null}
        {activeTab === 'Visual Debugger' ? <CssVisualDebugger /> : null}
        {(activeTab === 'Saved Experiments' || activeTab === 'Recent Activity' || activeTab === 'My Workspace') ? <StudentWorkspace initialSection={activeTab === 'Recent Activity' ? 'recent' : 'saved'} recentConcepts={recent.map(id => lessons.find(item => item.id === id)).filter((item): item is Lesson => Boolean(item)).map(({ id, title, group }) => ({ id, title, group }))} favoriteConcepts={favorites.map(id => lessons.find(item => item.id === id)).filter((item): item is Lesson => Boolean(item)).map(({ id, title, group }) => ({ id, title, group }))} onNavigate={tab => setActiveTab(tab)} onSelectConcept={id => selectLesson(id)} onOpenFeedback={() => setShowFeedback(true)} /> : null}
        {activeTab === 'Transform & Animation Lab' ? <TransformAnimationLab /> : null}
        {activeTab === 'Playground' ? <PlaygroundStudio key={playgroundStarter?.id ?? 'default'} starter={playgroundStarter} /> : null}
        {activeTab === 'Compare' ? <ComparisonLibrary /> : null}
        {activeTab === 'Predict' ? <PredictDiscover /> : null}
        {activeTab === 'Examples' ? <BuildExampleLibrary onOpen={example => { setPlaygroundStarter(example); setActiveTab('Playground') }} /> : null}
        {activeTab === 'Practice' ? <PracticeStudio /> : null}
        {(['Flexbox lab', 'Grid lab', 'Box model', 'Positioning', 'Responsive'].includes(activeTab)) && <VisualizerSuite tab={activeTab as 'Flexbox lab' | 'Grid lab' | 'Box model' | 'Positioning' | 'Responsive'} />}
        {activeTab === 'Subject' && <SubjectExplorer
          subjectId={activeSubjectId}
          selectedCourseId={selectedCourseId}
          favorites={favorites}
          onBackHome={() => setActiveTab('Overview')}
          onSelectCourse={courseId => openSubject(activeSubjectId, courseId)}
          onSelectConcept={id => selectLesson(id, { focusMode: true })}
          onOpenVisualizer={(tab: VisualizerTabRef) => setActiveTab(tab)}
        />}
        {activeTab === 'Overview' && <HomepageExperience
          currentUser={currentUser}
          lessonsCount={lessons.length}
          favoritesCount={favorites.length}
          completedCount={completed.length}
          curriculum={curriculum}
          allLessons={lessons.map(({ id, title, group, description }) => ({ id, title, group, description }))}
          recentLessons={recent.map(id => lessons.find(item => item.id === id)).filter((item): item is Lesson => Boolean(item)).map(({ id, title, group, description }) => ({ id, title, group, description }))}
          favoriteLessons={favorites.map(id => lessons.find(item => item.id === id)).filter((item): item is Lesson => Boolean(item)).map(({ id, title, group, description }) => ({ id, title, group, description }))}
          onNavigate={tab => setActiveTab(tab)}
          onSelectGroup={group => { setActiveTab('Learn'); setQuery(group) }}
          onSelectLesson={id => selectLesson(id)}
          onSelectModule={mod => selectLesson(lessons.find(item => item.title === mod.topics[0])?.id ?? lessons[0].id)}
          onOpenFeedback={() => setShowFeedback(true)}
          onSelectSubject={id => openSubject(id)}
        />}
        {activeTab === 'Learn' && <section className={`learning-layout ${showConceptIndex ? '' : 'is-focused'}`}>{showConceptIndex && <div className="lesson-list-panel"><div className="eyebrow-line">VISUAL CONCEPTS</div><h1>Learn by seeing.</h1><p className="panel-intro">Focused, interactive concepts where visual behavior explains the rule.</p><div className="search-box"><Search size={16} /><input ref={learnSearchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search concepts..." /><kbd>⌘ K</kbd></div><div className="learn-group-pills" role="tablist" aria-label="Filter library groups">{['All', 'HTML', 'CSS', 'Flexbox', 'Grid', 'Positioning', 'Responsive'].map(g => <button key={g} type="button" role="tab" aria-selected={groupFilter === g} className={groupFilter === g ? 'active' : ''} onClick={() => setGroupFilter(g)}>{g}</button>)}</div>{query.trim() && <div className="search-discoveries">{comparisons.filter(item => item.title.toLowerCase().includes(query.toLowerCase())).slice(0, 3).map(item => <button key={item.id} onClick={() => setActiveTab("Compare")}>Compare: {item.title} <ArrowRight size={12} /></button>)}{buildExamples.filter(item => item.title.toLowerCase().includes(query.toLowerCase()) || item.concepts.some(term => term.toLowerCase().includes(query.toLowerCase()))).slice(0, 3).map(item => <button key={item.id} onClick={() => { setPlaygroundStarter(item); setActiveTab("Playground") }}>Example: {item.title} <ArrowRight size={12} /></button>)}<button onClick={() => setActiveTab("Practice")}>Practice challenges <ArrowRight size={12} /></button></div>}<div className="lesson-groups">{['HTML', 'CSS', 'Flexbox', 'Grid', 'Positioning', 'Responsive'].filter(g => groupFilter === 'All' || groupFilter === g).map(group => { const groupItems = filteredLessons.filter(l => l.group === group); if (groupItems.length === 0) return null; return <div className="lesson-group" key={group} data-group={group}><div className="group-heading">{group}<span>{groupItems.length}</span></div>{groupItems.map(l => <button key={l.id} onClick={() => selectLesson(l.id)} className={`lesson-list-item ${activeLesson === l.id ? 'selected' : ''}`}><span className={`lesson-dot ${completed.includes(l.id) ? 'done' : ''}`}>{completed.includes(l.id) ? <Check size={11} /> : null}</span><span>{l.title}</span>{favorites.includes(l.id) && <i className="fav-dot" title="Saved concept" />}</button>)}</div>; })}</div></div>}<article className="lesson-content">{!showConceptIndex && <div className="vistra-focus-bar"><button type="button" className="vistra-back-course-btn" onClick={() => setShowConceptIndex(true)}><BookOpen size={13} aria-hidden="true" /><span>Browse all concepts</span></button></div>}<ConceptExperience key={lesson.id} lesson={lesson} saved={favorites.includes(lesson.id)} onToggleFavorite={() => toggleFavorite(lesson.id)} onBackToCourse={(subjectId, courseId) => openSubject(subjectId, courseId)} onOpenExample={(exampleHtml, exampleCss, title) => { setPlaygroundStarter({ id: `lesson-${lesson.id}`, title, category: lesson.group, description: lesson.description, concepts: [lesson.group], html: exampleHtml, css: exampleCss }); setActiveTab("Playground") }} onExplore={title => { const found = lessons.find(item => item.title.toLowerCase() === title.toLowerCase()); if (found) selectLesson(found.id); else { const lower = title.toLowerCase(); setActiveTab(lower.includes("grid") ? "Grid lab" : lower.includes("flex") ? "Flexbox lab" : lower.includes("box") ? "Box model" : lower.includes("position") ? "Positioning" : lower.includes("responsive") ? "Responsive" : lower === "compare" ? "Compare" : "Playground") } }} onPractice={() => setActiveTab("Practice")} /></article></section>}
        {activeTab === 'Build & Experiment' && <section className="lab-page"><div className="page-heading"><div><div className="eyebrow-line">OPEN ENDED PRACTICE</div><h1>Build something small.</h1><p>Start with the working playground and shape a profile card, landing page, or layout of your own.</p></div><button className="primary-button" onClick={() => setActiveTab('Playground')}>Open playground <ArrowRight size={16} /></button></div><div className="course-grid"><button className="course-card" onClick={() => { setPlaygroundStarter(undefined); setActiveTab('Playground') }}><div className="course-icon blue"><Code2 size={20} /></div><h3>Profile card</h3><p>Personalize a compact introduction with spacing, color, and type.</p><div className="course-card-bottom">Start building <ArrowRight size={15} /></div></button><button className="course-card" onClick={() => setActiveTab('Flexbox lab')}><div className="course-icon purple"><Braces size={20} /></div><h3>Explore a layout</h3><p>Try different directions and alignment before building a page.</p><div className="course-card-bottom">Open Flexbox lab <ArrowRight size={15} /></div></button></div></section>}
          </motion.div>
        </MotionConfig>
      </div>
      <footer className="footer"><span>Made for curious minds.</span><span>Vistra <span className="footer-dot">·</span> Learn by building</span></footer>
    </main>
    {showFeedback && <FeedbackModal activeLab={activeTab} onClose={() => { setShowFeedback(false); window.requestAnimationFrame(() => feedbackBtnRef.current?.focus()); }} />}
    {!currentUser && <GuestLoginPrompt />}
    {showHelp && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="help-modal-title"><div ref={helpCardRef} onKeyDown={(e) => trapModalTab(e, helpCardRef.current)} className="modal-card"><div className="modal-head"><h2 id="help-modal-title"><CircleHelp size={16} /> Keyboard Shortcuts</h2><button ref={helpCloseRef} type="button" className="ws-icon-btn" onClick={() => { setShowHelp(false); window.requestAnimationFrame(() => helpBtnRef.current?.focus()); }} aria-label="Close help dialog"><X size={16} /></button></div><div className="modal-shortcuts"><div><kbd>Ctrl / ⌘ + K</kbd><span>Focus concept search</span></div><div><kbd>Ctrl / ⌘ + Enter</kbd><span>Run preview</span></div><div><kbd>Shift + Alt + F</kbd><span>Format HTML &amp; CSS</span></div><div><kbd>Ctrl / ⌘ + S</kbd><span>Save or export</span></div><div><kbd>Ctrl + M</kbd><span>Switch editor pane</span></div><div><kbd>Esc</kbd><span>Close dialog or menu</span></div></div><div className="modal-actions"><button type="button" className="primary-button" onClick={() => { setShowHelp(false); window.requestAnimationFrame(() => helpBtnRef.current?.focus()); }}>Got it</button></div></div></div>}
  </div>;
}
