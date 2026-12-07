'use client';

import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Code2,
  Heart,
  Sparkles,
} from 'lucide-react';
import { explainConcept, type ConceptSource } from '../app/concept-content';
import { curriculum } from '../app/curriculum';
import { getConceptByLessonId } from '@/lib/subjects';
import { InteractiveConceptStage } from './InteractiveConceptStage';

export function ConceptExperience({
  lesson,
  saved,
  onToggleFavorite,
  onBackToCourse,
  onOpenExample,
  onExplore,
  onPractice,
}: {
  lesson: ConceptSource & { id?: string };
  saved: boolean;
  onToggleFavorite: () => void;
  onBackToCourse?: (subjectId: string, courseId: string | null) => void;
  onOpenExample: (html: string, css: string, title: string) => void;
  onExplore: (title: string) => void;
  onPractice: () => void;
}) {
  const content = useMemo(() => explainConcept(lesson, curriculum), [lesson]);

  const conceptContext = useMemo(
    () => (lesson.id ? getConceptByLessonId(lesson.id) : undefined),
    [lesson.id],
  );

  const targetLab =
    conceptContext?.concept.visualizerTab ??
    (lesson.group === 'Flexbox'
      ? 'Flexbox lab'
      : lesson.group === 'Grid'
        ? 'Grid lab'
        : lesson.title.toLowerCase().includes('box')
          ? 'Box model'
          : lesson.group === 'Responsive'
            ? 'Responsive'
            : lesson.group === 'Positioning'
              ? 'Positioning'
              : lesson.group === 'HTML'
                ? 'HTML Playground'
                : 'Playground');

  return (
    <article className="vistra-concept-studio">
      {/* A. CONCEPT HEADER */}
      <header className="vistra-concept-hero">
        <div className="vistra-concept-nav-row">
          {conceptContext && onBackToCourse ? (
            <nav className="vistra-breadcrumbs" aria-label="Concept breadcrumb">
              <button
                type="button"
                onClick={() => onBackToCourse(conceptContext.subject.id, null)}
              >
                {conceptContext.subject.title}
              </button>
              <ChevronRight size={13} aria-hidden="true" />
              <button
                type="button"
                onClick={() =>
                  onBackToCourse(conceptContext.subject.id, conceptContext.course.id)
                }
              >
                {conceptContext.course.title}
              </button>
              <ChevronRight size={13} aria-hidden="true" />
              <strong>{lesson.title}</strong>
            </nav>
          ) : (
            <div className="concept-meta">
              <span>{lesson.group}</span>
              <span>{lesson.level ?? 'Explore'}</span>
            </div>
          )}

          <div className="vistra-concept-header-actions">
            {conceptContext && onBackToCourse ? (
              <button
                type="button"
                className="vistra-back-course-btn"
                onClick={() =>
                  onBackToCourse(conceptContext.subject.id, conceptContext.course.id)
                }
              >
                <ArrowLeft size={13} aria-hidden="true" />
                <span>Back to {conceptContext.course.title}</span>
              </button>
            ) : null}
            <button
              type="button"
              className={`favorite-button ${saved ? 'saved' : ''}`}
              onClick={onToggleFavorite}
              aria-pressed={saved}
            >
              <Heart size={15} aria-hidden="true" />
              <span>{saved ? 'Saved' : 'Save concept'}</span>
            </button>
          </div>
        </div>

        <div className="vistra-concept-title-block">
          <div className="vistra-concept-tags">
            <span className="vistra-kicker">{lesson.group}</span>
            {conceptContext?.concept.groupTitle ? (
              <span className="dash-tag">{conceptContext.concept.groupTitle}</span>
            ) : null}
          </div>
          <h1>{lesson.title}</h1>
          <p className="vistra-concept-intro">{lesson.description || content.introduction}</p>
        </div>
      </header>

      {/* B. INTERACTIVE VISUALIZATION CENTERPIECE */}
      <section className="vistra-concept-stage-wrap" aria-label="Interactive visual stage">
        <div className="vistra-concept-stage-head">
          <div>
            <span className="vistra-kicker">INTERACTIVE LAB</span>
            <h2>Experiment with {lesson.title.toLowerCase()}</h2>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="vistra-stage-launch-light"
              onClick={() =>
                onOpenExample(content.playground.html, content.playground.css, lesson.title)
              }
            >
              <Code2 size={13} aria-hidden="true" />
              <span>Try in Playground</span>
            </button>
            <button
              type="button"
              className="vistra-stage-launch-light"
              onClick={() => onExplore(targetLab)}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>Full {targetLab}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <InteractiveConceptStage title={lesson.title} group={lesson.group} />
      </section>

      {/* C. CONCISE BEHAVIORAL SUMMARY */}
      <div className="vistra-note-block">
        <span className="vistra-subject-num">01</span>
        <div>
          <h3>How it behaves</h3>
          <p>{content.mechanics}</p>
        </div>
      </div>

      {content.related.length > 0 ? (
        <section className="vistra-concept-related" aria-label="Related concepts">
          <div className="vistra-related-head">
            <span className="vistra-kicker">RELATED CONCEPTS</span>
            <button type="button" className="vistra-subject-link" onClick={onPractice}>
              <span>Practice challenge</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="related-links">
            {content.related.map((title) => (
              <button key={title} type="button" onClick={() => onExplore(title)}>
                <span>{title}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
