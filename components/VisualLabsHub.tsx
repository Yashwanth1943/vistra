'use client';

import { ArrowRight, Box, Braces, Code2, MonitorPlay, MousePointerClick, PanelsTopLeft, Sliders, Smartphone, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';
import { MOTION_EASE, MOTION_TIMING, MotionProvider } from './MotionPrimitives';

export type VisualLabItem = {
  tab: string;
  title: string;
  summary: string;
  tag: string;
  group: 'layout' | 'studio';
  icon: typeof Braces;
};

const VISUAL_LABS: VisualLabItem[] = [
  {
    tab: 'Flexbox lab',
    title: 'Flexbox',
    tag: '1D Layout & Axes',
    summary: 'Manipulate main/cross axis direction, alignment, wrap, and item flex sizing with live free-space telemetry.',
    group: 'layout',
    icon: Braces,
  },
  {
    tab: 'Grid lab',
    title: 'Grid',
    tag: '2D Tracks & Placement',
    summary: 'Shape rows, columns, named areas, and per-item self-alignment with real computed track measurements.',
    group: 'layout',
    icon: MonitorPlay,
  },
  {
    tab: 'Box model',
    title: 'Box Model',
    tag: 'Sizing & Layers',
    summary: 'Inspect content, padding, border, and margin bounds side-by-side under border-box and content-box.',
    group: 'layout',
    icon: Box,
  },
  {
    tab: 'Positioning',
    title: 'Positioning',
    tag: 'Flow & Coordinates',
    summary: 'Test static, relative, absolute, fixed, and sticky offsets against containing blocks and z-index contexts.',
    group: 'layout',
    icon: PanelsTopLeft,
  },
  {
    tab: 'Responsive',
    title: 'Responsive Design',
    tag: 'Viewports & Breakpoints',
    summary: 'Resize a live container across breakpoints and spot horizontal overflow as media queries trigger.',
    group: 'layout',
    icon: Smartphone,
  },
  {
    tab: 'Transform & Animation Lab',
    title: 'Transform & Animations',
    tag: '2D Motion & Timing',
    summary: 'Adjust translate, rotate, scale, skew, transform-origin, cubic-bezier curves, and @keyframes loops.',
    group: 'layout',
    icon: Wand2,
  },
  {
    tab: 'HTML Playground',
    title: 'HTML Playground',
    tag: 'DOM Tree & Forms',
    summary: 'Edit semantic HTML, reorder sibling nodes, inspect element bounds, and see the live DOM hierarchy.',
    group: 'studio',
    icon: Code2,
  },
  {
    tab: 'CSS Playground',
    title: 'CSS Playground',
    tag: 'Properties & Cascade',
    summary: 'Explore live CSS declarations alongside selector specificity and cascade conflict resolution.',
    group: 'studio',
    icon: Sliders,
  },
  {
    tab: 'Playground',
    title: 'Code Playground',
    tag: 'Split HTML / CSS Editor',
    summary: 'Write HTML and CSS side by side in a focused obsidian editor synced with an instant browser preview.',
    group: 'studio',
    icon: Code2,
  },
  {
    tab: 'Visual Debugger',
    title: 'CSS Visual Debugger',
    tag: 'Computed Inspection',
    summary: 'Click elements to inspect computed box geometry, cascade winners, and why rules behave as they do.',
    group: 'studio',
    icon: MousePointerClick,
  },
];

export function VisualLabsHub({ onOpenLab }: { onOpenLab: (tab: string) => void }) {
  const layoutLabs = VISUAL_LABS.filter((item) => item.group === 'layout');
  const studioLabs = VISUAL_LABS.filter((item) => item.group === 'studio');

  return (
    <MotionProvider>
      <section className="vistra-labs-hub" aria-label="Visual Labs">
        <header className="vistra-labs-header">
          <span className="vistra-kicker">VISUAL LABORATORIES</span>
          <h1>Learn by experimenting.</h1>
          <p>
            Select any interactive studio to manipulate real layout properties, inspect browser measurements, and observe immediate visual feedback.
          </p>
        </header>

        <div className="vistra-labs-section">
          <div className="vistra-labs-section-head">
            <span className="vistra-subject-num">01</span>
            <h2>Layout &amp; Visual Systems</h2>
          </div>
          <div className="vistra-labs-grid">
            {layoutLabs.map((lab, idx) => (
              <motion.button
                key={lab.tab}
                type="button"
                className="vistra-lab-tile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: MOTION_TIMING.standard,
                  delay: idx * 0.03,
                  ease: MOTION_EASE,
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onOpenLab(lab.tab)}
              >
                <div className="vistra-lab-tile-top">
                  <span className="vistra-lab-icon">
                    <lab.icon size={17} aria-hidden="true" />
                  </span>
                  <span className="vistra-lab-tag">{lab.tag}</span>
                </div>
                <h3>{lab.title}</h3>
                <p>{lab.summary}</p>
                <span className="vistra-lab-cta">
                  <span>Open lab</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="vistra-labs-section">
          <div className="vistra-labs-section-head">
            <span className="vistra-subject-num">02</span>
            <h2>Playgrounds &amp; Inspectors</h2>
          </div>
          <div className="vistra-labs-grid">
            {studioLabs.map((lab, idx) => (
              <motion.button
                key={lab.tab}
                type="button"
                className="vistra-lab-tile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: MOTION_TIMING.standard,
                  delay: (idx + 2) * 0.03,
                  ease: MOTION_EASE,
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onOpenLab(lab.tab)}
              >
                <div className="vistra-lab-tile-top">
                  <span className="vistra-lab-icon">
                    <lab.icon size={17} aria-hidden="true" />
                  </span>
                  <span className="vistra-lab-tag">{lab.tag}</span>
                </div>
                <h3>{lab.title}</h3>
                <p>{lab.summary}</p>
                <span className="vistra-lab-cta">
                  <span>Open studio</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>
    </MotionProvider>
  );
}
