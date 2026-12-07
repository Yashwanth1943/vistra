'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, Braces, Code2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { CurriculumModule } from '../app/curriculum';
import {
  readPlaygroundDraft,
  readRecentLabs,
  type RecentLabEntry,
} from '../app/student-store';
import { MOTION_EASE, MOTION_TIMING, MotionProvider, WordReveal } from './MotionPrimitives';

export type HomepageLessonSummary = {
  id: string;
  title: string;
  group: string;
  description?: string;
};

type HomepageUserView = {
  id: string;
  name: string;
  email: string;
  role: string;
} | null;

type HomepageExperienceProps = {
  currentUser: HomepageUserView;
  lessonsCount: number;
  favoritesCount: number;
  completedCount: number;
  curriculum: CurriculumModule[];
  allLessons: HomepageLessonSummary[];
  recentLessons: HomepageLessonSummary[];
  favoriteLessons: HomepageLessonSummary[];
  onNavigate: (tab: string) => void;
  onSelectGroup: (group: string) => void;
  onSelectLesson: (id: string) => void;
  onSelectModule: (module: CurriculumModule) => void;
  onOpenFeedback: () => void;
  onSelectSubject?: (subjectId: string) => void;
};

function WebDevSubjectPreview() {
  return (
    <div className="vistra-subject-visual vistra-subject-visual--web" aria-hidden="true">
      <div className="vistra-visual-chrome">
        <span />
        <span />
        <span />
        <code>display: grid; gap: 10px;</code>
      </div>
      <div className="vistra-web-preview-grid">
        <div className="vistra-web-node vistra-web-node--wide">
          <span>&lt;header&gt;</span>
          <small>1fr</small>
        </div>
        <div className="vistra-web-node">
          <span>&lt;nav&gt;</span>
          <small>flex</small>
        </div>
        <div className="vistra-web-node vistra-web-node--accent">
          <span>&lt;main&gt;</span>
          <small>grid-area</small>
        </div>
      </div>
    </div>
  );
}

function PlaygroundStudioPreview() {
  return (
    <div className="vistra-subject-visual vistra-subject-visual--web" aria-hidden="true">
      <div className="vistra-visual-chrome">
        <span />
        <span />
        <span />
        <code>&lt;dom-tree&gt; + cascade</code>
      </div>
      <div className="vistra-python-trace">
        <div className="vistra-trace-row is-active">
          <code>HTML</code>
          <span>&lt;header&gt; &gt; &lt;nav&gt;</span>
          <em>inspect bounds</em>
        </div>
        <div className="vistra-trace-row">
          <code>CSS</code>
          <span>specificity (0,2,0)</span>
          <em>computed winner</em>
        </div>
        <div className="vistra-trace-row">
          <code>LIVE</code>
          <span>HTML + CSS split</span>
          <em>instant preview</em>
        </div>
      </div>
    </div>
  );
}

export function HomepageExperience({
  recentLessons,
  onNavigate,
  onSelectLesson,
}: HomepageExperienceProps) {
  const [heroMode, setHeroMode] = useState<'distribute' | 'columns' | 'stack'>('distribute');
  const [recentLabs, setRecentLabs] = useState<RecentLabEntry[]>([]);
  const [playgroundDraft, setPlaygroundDraft] = useState<{ html: string; css: string } | null>(null);

  useEffect(() => {
    setRecentLabs(readRecentLabs().filter((entry) => entry.tab !== 'Overview'));
    setPlaygroundDraft(readPlaygroundDraft());
  }, []);

  const continueTarget = useMemo(() => {
    if (playgroundDraft) {
      return {
        kicker: 'Active Playground Draft',
        title: 'Code Playground',
        detail: `${playgroundDraft.html.length} chars HTML · ${playgroundDraft.css.length} chars CSS`,
        cta: 'Resume Playground',
        action: () => onNavigate('Playground'),
      };
    }
    if (recentLabs.length > 0) {
      const latestLab = recentLabs[0];
      return {
        kicker: 'Recent Laboratory',
        title: latestLab.tab,
        detail: `Last opened at ${latestLab.visitedAt}`,
        cta: `Return to ${latestLab.tab}`,
        action: () => onNavigate(latestLab.tab),
      };
    }
    if (recentLessons.length > 0) {
      const latestLesson = recentLessons[0];
      return {
        kicker: 'Recent Concept',
        title: latestLesson.title,
        detail: `${latestLesson.group} concept guide`,
        cta: 'Resume concept',
        action: () => onSelectLesson(latestLesson.id),
      };
    }
    return null;
  }, [playgroundDraft, recentLabs, recentLessons, onNavigate, onSelectLesson]);

  const scrollToLabs = () => {
    const el = document.getElementById('explore-labs');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const heroCssSnippet =
    heroMode === 'distribute'
      ? `display: flex;\njustify-content: space-between;\ngap: 14px;`
      : heroMode === 'columns'
        ? `display: grid;\ngrid-template-columns: repeat(3, 1fr);\ngap: 14px;`
        : `display: flex;\nflex-direction: column;\ngap: 10px;`;

  return (
    <MotionProvider>
      <div className="vistra-home">
        {/* A. IMMERSIVE HERO EXPERIENCE */}
        <section className="vistra-hero" aria-label="Vistra Hero">
          <div className="vistra-hero-copy">
            <div className="vistra-kicker">
              <Sparkles size={13} aria-hidden="true" />
              <span>VISUAL PROGRAMMING STUDIO</span>
            </div>
            <h1>
              <WordReveal text="Learn by seeing. Not memorizing." accentFromWord={3} />
            </h1>
            <p className="vistra-hero-lead">
              Vistra turns invisible browser layouts and code execution into live, tactile visual stages you can manipulate in real time.
            </p>
            <div className="vistra-hero-cta-row">
              <button
                type="button"
                className="vistra-primary-cta"
                onClick={scrollToLabs}
              >
                <span>Explore Visual Labs</span>
                <ArrowDownRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="vistra-hero-stage" aria-label="Live interactive visual preview">
            <div className="vistra-stage-topbar">
              <div className="vistra-stage-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="vistra-stage-modes" role="tablist" aria-label="Hero layout mode">
                {(
                  [
                    { id: 'distribute', label: 'Flex Row' },
                    { id: 'columns', label: 'Grid 3-Col' },
                    { id: 'stack', label: 'Column Stack' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={heroMode === item.id}
                    className={heroMode === item.id ? 'active' : ''}
                    onClick={() => setHeroMode(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`vistra-stage-canvas mode-${heroMode}`}>
              {[
                { num: '01', label: 'Structure', hue: 'violet' },
                { num: '02', label: 'Layout', hue: 'cyan' },
                { num: '03', label: 'Behavior', hue: 'indigo' },
              ].map((block) => (
                <motion.div
                  key={block.num}
                  layout
                  transition={{ duration: MOTION_TIMING.standard, ease: MOTION_EASE }}
                  className={`vistra-stage-block hue-${block.hue}`}
                >
                  <code>{block.num}</code>
                  <strong>{block.label}</strong>
                </motion.div>
              ))}
            </div>

            <div className="vistra-stage-footer">
              <pre>
                <code>{heroCssSnippet}</code>
              </pre>
              <button
                type="button"
                className="vistra-stage-launch"
                onClick={() => onNavigate('Flexbox lab')}
              >
                <span>Open live lab</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* B. EXPLORE VISUAL LABS (DIRECT TO INTERACTIVE EXPERIENCES) */}
        <section id="explore-labs" className="vistra-subjects" aria-label="Explore Visual Labs">
          <div className="vistra-section-intro">
            <span className="vistra-kicker">INTERACTIVE ENVIRONMENTS</span>
            <h2>Explore Visual Labs</h2>
            <p>
              Experiment directly with CSS layout engines, alignment guides, DOM trees, and live code previews—no theory walls required.
            </p>
          </div>

          <div className="vistra-subject-list">
            <article className="vistra-subject-panel accent-violet">
              <div className="vistra-subject-body">
                <div className="vistra-subject-meta">
                  <span className="vistra-subject-num">01</span>
                  <span className="vistra-availability is-live">6 visualizers</span>
                </div>

                <h3>
                  <Braces size={22} aria-hidden="true" />
                  <span>Layout &amp; Positioning Labs</span>
                </h3>
                <p className="vistra-subject-tagline">
                  Manipulate Flexbox axes, Grid tracks, Box Model bounds, positioning offsets, and responsive breakpoints with real browser measurements.
                </p>

                <div className="vistra-course-pills" aria-label="Featured layout labs">
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('Flexbox lab')}>
                    <strong>Flexbox</strong>
                    <span>Main &amp; cross axis</span>
                  </button>
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('Grid lab')}>
                    <strong>CSS Grid</strong>
                    <span>Tracks &amp; alignment</span>
                  </button>
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('Box model')}>
                    <strong>Box Model</strong>
                    <span>Layers &amp; sizing</span>
                  </button>
                </div>

                <div className="vistra-subject-actions">
                  <button
                    type="button"
                    className="vistra-subject-cta"
                    onClick={() => onNavigate('Visual Labs')}
                  >
                    <span>Explore All Visual Labs</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="vistra-subject-link"
                    onClick={() => onNavigate('Flexbox lab')}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>Open Flexbox Lab</span>
                  </button>
                </div>
              </div>

              <div className="vistra-subject-preview-col">
                <WebDevSubjectPreview />
              </div>
            </article>

            <article className="vistra-subject-panel accent-cyan">
              <div className="vistra-subject-body">
                <div className="vistra-subject-meta">
                  <span className="vistra-subject-num">02</span>
                  <span className="vistra-availability is-live">4 studios</span>
                </div>

                <h3>
                  <Code2 size={22} aria-hidden="true" />
                  <span>Playgrounds &amp; Inspectors</span>
                </h3>
                <p className="vistra-subject-tagline">
                  Inspect semantic DOM hierarchies, test cascade specificity rules, and write live HTML + CSS side by side.
                </p>

                <div className="vistra-course-pills" aria-label="Featured code studios">
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('HTML Playground')}>
                    <strong>HTML Playground</strong>
                    <span>DOM tree &amp; forms</span>
                  </button>
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('CSS Playground')}>
                    <strong>CSS Playground</strong>
                    <span>Cascade &amp; properties</span>
                  </button>
                  <button type="button" className="vistra-course-pill" onClick={() => onNavigate('Playground')}>
                    <strong>Code Playground</strong>
                    <span>Split editor</span>
                  </button>
                </div>

                <div className="vistra-subject-actions">
                  <button
                    type="button"
                    className="vistra-subject-cta"
                    onClick={() => onNavigate('Playground')}
                  >
                    <span>Open Code Playground</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="vistra-subject-link"
                    onClick={() => onNavigate('Visual Debugger')}
                  >
                    <span>Open CSS Visual Debugger</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="vistra-subject-preview-col">
                <PlaygroundStudioPreview />
              </div>
            </article>
          </div>
        </section>

        {/* C. CONTINUE EXPLORING (ONLY WHEN ACTUAL ACTIVITY EXISTS) */}
        {continueTarget ? (
          <section className="vistra-continue" aria-label="Continue Exploring">
            <div className="vistra-continue-info">
              <span className="vistra-kicker">{continueTarget.kicker}</span>
              <h2>{continueTarget.title}</h2>
              <p>{continueTarget.detail}</p>
            </div>
            <button
              type="button"
              className="vistra-primary-cta"
              onClick={continueTarget.action}
            >
              <span>{continueTarget.cta}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
        ) : null}
      </div>
    </MotionProvider>
  );
}
