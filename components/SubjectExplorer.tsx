'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronRight,
  Code2,
  Layers,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  getCuratedReleasedSubjectById,
  getCuratedReleasedSubjects,
  type ConceptDefinition,
  type CourseDefinition,
  type VisualizerTabRef,
} from '@/lib/subjects';

interface SubjectExplorerProps {
  subjectId: string;
  selectedCourseId: string | null;
  favorites: string[];
  onBackHome: () => void;
  onSelectCourse: (courseId: string | null) => void;
  onSelectConcept: (lessonId: string) => void;
  onOpenVisualizer: (tab: VisualizerTabRef) => void;
}

function HtmlCourseShowcasePreview() {
  return (
    <div className="vistra-subject-visual vistra-subject-visual--web" aria-hidden="true">
      <div className="vistra-visual-chrome">
        <span />
        <span />
        <span />
        <code>semantic-dom.html</code>
      </div>
      <div className="vistra-web-preview-grid">
        <div className="vistra-web-node vistra-web-node--wide">
          <span>&lt;header&gt;</span>
          <small>landmark</small>
        </div>
        <div className="vistra-web-node">
          <span>&lt;article&gt;</span>
          <small>content</small>
        </div>
        <div className="vistra-web-node vistra-web-node--accent">
          <span>&lt;form&gt;</span>
          <small>inputs</small>
        </div>
      </div>
    </div>
  );
}

function CssCourseShowcasePreview() {
  return (
    <div className="vistra-subject-visual vistra-subject-visual--python" aria-hidden="true">
      <div className="vistra-visual-chrome">
        <span />
        <span />
        <span />
        <code>display: grid; gap: 12px;</code>
      </div>
      <div className="vistra-python-trace">
        <div className="vistra-trace-row">
          <code>box-model</code>
          <span>border-box</span>
          <em>280px</em>
        </div>
        <div className="vistra-trace-row is-active">
          <code>flexbox</code>
          <span>space-between</span>
          <em>row · 12px</em>
        </div>
        <div className="vistra-trace-row">
          <code>grid</code>
          <span>repeat(3, 1fr)</span>
          <em>responsive</em>
        </div>
      </div>
    </div>
  );
}

export function SubjectExplorer({
  subjectId,
  selectedCourseId,
  favorites,
  onBackHome,
  onSelectCourse,
  onSelectConcept,
  onOpenVisualizer,
}: SubjectExplorerProps) {
  const allSubjects = getCuratedReleasedSubjects();
  const subject = getCuratedReleasedSubjectById(subjectId) ?? allSubjects[0];

  const activeCourse: CourseDefinition | null = selectedCourseId
    ? subject.courses.find((c) => c.id === selectedCourseId) ?? null
    : null;

  const totalConcepts = subject.courses.reduce(
    (sum, course) => sum + course.concepts.length,
    0,
  );

  const groupedConcepts = useMemo(() => {
    if (!activeCourse) return [];
    const groups = new Map<string, ConceptDefinition[]>();
    for (const concept of activeCourse.concepts) {
      const label = concept.groupTitle || activeCourse.title;
      const list = groups.get(label) ?? [];
      list.push(concept);
      groups.set(label, list);
    }
    return Array.from(groups.entries()).map(([title, concepts]) => ({
      title,
      concepts,
    }));
  }, [activeCourse]);

  const courseVisualizers: VisualizerTabRef[] = useMemo(() => {
    if (!activeCourse) return [];
    return Array.from(
      new Set(
        activeCourse.concepts
          .map((c) => c.visualizerTab)
          .filter((tab): tab is VisualizerTabRef => Boolean(tab)),
      ),
    );
  }, [activeCourse]);

  return (
    <div className="vistra-subject-explorer">
      {/* Breadcrumb Navigation */}
      <div className="vistra-explorer-top">
        <nav className="vistra-breadcrumbs" aria-label="Course breadcrumb">
          <button type="button" onClick={onBackHome}>
            Home
          </button>
          <ChevronRight size={13} aria-hidden="true" />
          {activeCourse ? (
            <>
              <button type="button" onClick={() => onSelectCourse(null)}>
                {subject.title}
              </button>
              <ChevronRight size={13} aria-hidden="true" />
              <strong>{activeCourse.title}</strong>
            </>
          ) : (
            <strong>{subject.title}</strong>
          )}
        </nav>

        {activeCourse ? (
          <div className="vistra-subject-switcher" role="tablist" aria-label="Switch course">
            {subject.courses.map((course, idx) => (
              <button
                key={course.id}
                type="button"
                role="tab"
                aria-selected={course.id === activeCourse.id}
                className={course.id === activeCourse.id ? 'active' : ''}
                onClick={() => onSelectCourse(course.id)}
              >
                <span>0{idx + 1}</span>
                <strong>{course.title}</strong>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* LEVEL 1: WEB DEVELOPMENT SUBJECT SHOWCASE */}
      {!activeCourse ? (
        <>
          <section className={`vistra-explorer-hero accent-${subject.accent}`}>
            <div className="vistra-explorer-hero-main">
              <div className="vistra-subject-meta">
                <span className="vistra-subject-num">SUBJECT {subject.number}</span>
                <span className="vistra-availability is-live">
                  {totalConcepts} interactive concepts
                </span>
              </div>
              <h1>
                <Code2 size={28} aria-hidden="true" />
                <span>{subject.title}</span>
              </h1>
              <p>{subject.tagline}</p>
            </div>
          </section>

          <section className="vistra-subject-list" aria-label="Web Development courses">
            {subject.courses.map((course, idx) => {
              const isHtml = course.id === 'web-html';
              return (
                <article
                  key={course.id}
                  className={`vistra-subject-panel ${isHtml ? 'accent-violet' : 'accent-cyan'}`}
                >
                  <div className="vistra-subject-body">
                    <div className="vistra-subject-meta">
                      <span className="vistra-subject-num">COURSE 0{idx + 1}</span>
                      <span className="vistra-availability is-live">
                        {course.concepts.length} concepts
                      </span>
                    </div>

                    <h3>
                      {isHtml ? (
                        <Code2 size={22} aria-hidden="true" />
                      ) : (
                        <Sliders size={22} aria-hidden="true" />
                      )}
                      <span>{course.title}</span>
                    </h3>
                    <p className="vistra-subject-tagline">{course.summary}</p>

                    <div className="vistra-subject-actions">
                      <button
                        type="button"
                        className="vistra-subject-cta"
                        onClick={() => onSelectCourse(course.id)}
                      >
                        <span>Explore {course.title}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="vistra-subject-link"
                        onClick={() =>
                          onOpenVisualizer(isHtml ? 'HTML Playground' : 'Flexbox lab')
                        }
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        <span>{isHtml ? 'Open HTML Playground' : 'Open Flexbox Lab'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="vistra-subject-preview-col">
                    {isHtml ? <HtmlCourseShowcasePreview /> : <CssCourseShowcasePreview />}
                  </div>
                </article>
              );
            })}
          </section>
        </>
      ) : (
        /* LEVEL 2: DEDICATED HTML OR CSS COURSE PAGE */
        <section className="vistra-course-detail" aria-label={activeCourse.title}>
          <div className={`vistra-explorer-hero ${activeCourse.id === 'web-html' ? 'accent-violet' : 'accent-cyan'}`}>
            <div className="vistra-explorer-hero-main">
              <div className="vistra-subject-meta">
                <span className="vistra-subject-num">
                  {activeCourse.id === 'web-html' ? 'COURSE 01 · HTML' : 'COURSE 02 · CSS'}
                </span>
                <span className="vistra-availability is-live">
                  {activeCourse.concepts.length} concepts · {groupedConcepts.length} modules
                </span>
              </div>
              <h1>
                <Layers size={26} aria-hidden="true" />
                <span>{activeCourse.title}</span>
              </h1>
              <p>{activeCourse.summary}</p>
            </div>

            {courseVisualizers.length > 0 ? (
              <div className="vistra-course-visualizers">
                <span className="vistra-viz-label">Interactive labs in {activeCourse.title}</span>
                <div className="vistra-viz-chips">
                  {courseVisualizers.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className="vistra-viz-chip"
                      onClick={() => onOpenVisualizer(tab)}
                    >
                      <Sparkles size={12} aria-hidden="true" />
                      <span>{tab}</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className={`vistra-course-groups ${activeCourse.id === 'web-css' ? 'is-ledger' : ''}`}>
            {groupedConcepts.map((group, groupIdx) => (
              <div key={group.title} className="vistra-course-group-block">
                <div className="vistra-course-group-head">
                  <div className="vistra-course-group-title">
                    <span className="vistra-subject-num">
                      {String(groupIdx + 1).padStart(2, '0')}
                    </span>
                    <h2>{group.title}</h2>
                  </div>
                  <span className="vistra-group-count">
                    {group.concepts.length === 1
                      ? '1 concept'
                      : `${group.concepts.length} concepts`}
                  </span>
                </div>

                <div
                  className={
                    activeCourse.id === 'web-html'
                      ? 'vistra-html-index'
                      : 'vistra-css-ledger'
                  }
                >
                  {group.concepts.map((concept, idx) => {
                    const isBookmarked = Boolean(
                      concept.lessonId && favorites.includes(concept.lessonId),
                    );
                    if (activeCourse.id === 'web-html') {
                      return (
                        <button
                          key={concept.id}
                          type="button"
                          className="vistra-html-row"
                          onClick={() => {
                            if (concept.lessonId) {
                              onSelectConcept(concept.lessonId);
                            }
                          }}
                        >
                          <div className="vistra-html-row-left">
                            <span className="vistra-concept-num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div>
                              <h3>{concept.title}</h3>
                              <p>{concept.summary}</p>
                            </div>
                          </div>
                          <div className="vistra-html-row-right">
                            {isBookmarked ? (
                              <span className="vistra-concept-fav" title="Saved concept">
                                <Bookmark size={12} aria-hidden="true" />
                              </span>
                            ) : null}
                            <span className="vistra-html-row-cta">
                              <span>Explore</span>
                              <ArrowRight size={13} aria-hidden="true" />
                            </span>
                          </div>
                        </button>
                      );
                    }
                    return (
                      <div key={concept.id} className="vistra-concept-card">
                        <div className="vistra-concept-top">
                          <span className="vistra-concept-num">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="vistra-concept-badges">
                            {isBookmarked ? (
                              <span className="vistra-concept-fav" title="Saved concept">
                                <Bookmark size={12} aria-hidden="true" />
                              </span>
                            ) : null}
                            {concept.visualizerTab ? (
                              <button
                                type="button"
                                className="vistra-concept-lab-tag"
                                onClick={() => onOpenVisualizer(concept.visualizerTab!)}
                              >
                                {concept.visualizerTab}
                              </button>
                            ) : null}
                          </div>
                        </div>
                        <h3>{concept.title}</h3>
                        <p>{concept.summary}</p>
                        <button
                          type="button"
                          className="vistra-concept-open"
                          onClick={() => {
                            if (concept.lessonId) {
                              onSelectConcept(concept.lessonId);
                            }
                          }}
                        >
                          <BookOpen size={13} aria-hidden="true" />
                          <span>Open concept</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
