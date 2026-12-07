import { curriculum } from '../app/curriculum';
import { lessons, type Lesson } from './lessons';

export type AvailabilityStatus = 'available' | 'planned';

export type VisualizerTabRef =
  | 'HTML Playground'
  | 'CSS Playground'
  | 'Flexbox lab'
  | 'Grid lab'
  | 'Box model'
  | 'Positioning'
  | 'Responsive'
  | 'Transform & Animation Lab'
  | 'Playground'
  | 'Visual Debugger';

export interface ConceptDefinition {
  id: string;
  title: string;
  status: AvailabilityStatus;
  lessonId: string | null;
  visualizerTab: VisualizerTabRef | null;
  summary: string;
  groupTitle?: string;
}

export interface CourseDefinition {
  id: string;
  title: string;
  status: AvailabilityStatus;
  summary: string;
  concepts: ConceptDefinition[];
}

export interface SubjectDefinition {
  id: string;
  slug: string;
  number: string;
  title: string;
  tagline: string;
  status: AvailabilityStatus;
  accent: 'violet' | 'cyan' | 'amber';
  courses: CourseDefinition[];
}

function resolveVisualizerForModule(moduleId: string): VisualizerTabRef | null {
  if (moduleId === 'html' || moduleId === 'website') return 'HTML Playground';
  if (moduleId === 'box-model') return 'Box model';
  if (moduleId.startsWith('flex')) return 'Flexbox lab';
  if (moduleId.startsWith('grid')) return 'Grid lab';
  if (moduleId === 'position') return 'Positioning';
  if (moduleId === 'responsive') return 'Responsive';
  return 'CSS Playground';
}

const lessonByModuleAndTitle = new Map<string, Lesson>();
for (const mod of curriculum) {
  for (const topic of mod.topics) {
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const match = lessons.find(
      (l) =>
        l.id === slug ||
        l.id === `${mod.id}-${slug}` ||
        l.title.toLowerCase() === topic.toLowerCase(),
    );
    if (match) {
      lessonByModuleAndTitle.set(`${mod.id}:${topic}`, match);
    }
  }
}

function resolveCourseGroupTitle(moduleId: string): string {
  switch (moduleId) {
    case 'html':
      return 'HTML Foundations';
    case 'website':
      return 'Building Multi-Page Websites';
    case 'css':
      return 'CSS Fundamentals';
    case 'selectors':
      return 'Selectors and Styling';
    case 'box-model':
    case 'sizing':
      return 'Box Model and Sizing';
    case 'flex-intro':
    case 'flex-properties':
    case 'flex-sizing':
      return 'Flexbox';
    case 'grid':
    case 'grid-advanced':
      return 'CSS Grid';
    case 'position':
      return 'Positioning';
    case 'responsive':
      return 'Responsive Design';
    case 'tailwind':
      return 'Tailwind CSS';
    default:
      return 'Core Concepts';
  }
}

function buildConceptsFromModules(moduleIds: string[]): ConceptDefinition[] {
  const seenLessonIds = new Set<string>();
  return curriculum
    .filter((mod) => moduleIds.includes(mod.id))
    .flatMap((mod) => {
      const visualizerTab = resolveVisualizerForModule(mod.id);
      const groupTitle = resolveCourseGroupTitle(mod.id);
      return mod.topics.flatMap((topic) => {
        const lesson = lessonByModuleAndTitle.get(`${mod.id}:${topic}`);
        if (!lesson) {
          throw new Error(`Missing lesson mapping for ${mod.id}:${topic}`);
        }
        if (seenLessonIds.has(lesson.id)) {
          return [];
        }
        seenLessonIds.add(lesson.id);
        return [
          {
            id: lesson.id,
            title: lesson.title,
            status: 'available' as const,
            lessonId: lesson.id,
            visualizerTab,
            summary: lesson.description,
            groupTitle,
          },
        ];
      });
    });
}

function buildPlannedConcept(id: string, title: string, summary: string): ConceptDefinition {
  return {
    id,
    title,
    status: 'planned',
    lessonId: null,
    visualizerTab: null,
    summary,
  };
}

export const subjects: SubjectDefinition[] = [
  {
    id: 'web-development',
    slug: 'web-development',
    number: '01',
    title: 'Web Development',
    tagline: 'HTML structure, visual CSS layout engines, and interactive browser behavior.',
    status: 'available',
    accent: 'violet',
    courses: [
      {
        id: 'web-html',
        title: 'HTML',
        status: 'available',
        summary: 'Document structure, semantic elements, attributes, forms, and multi-page sites.',
        concepts: buildConceptsFromModules(['html', 'website']),
      },
      {
        id: 'web-css',
        title: 'CSS & Visual Layout',
        status: 'available',
        summary: 'Box model, cascade, Flexbox, Grid, positioning, and responsive layouts.',
        concepts: buildConceptsFromModules([
          'css',
          'box-model',
          'selectors',
          'sizing',
          'flex-intro',
          'flex-properties',
          'flex-sizing',
          'grid',
          'grid-advanced',
          'position',
          'tailwind',
          'responsive',
        ]),
      },
      {
        id: 'web-javascript',
        title: 'JavaScript',
        status: 'planned',
        summary: 'Execution flow, callbacks, timers, and asynchronous browser programming.',
        concepts: [
          buildPlannedConcept('js-callbacks', 'Callbacks', 'Visualize functions passed as arguments and invoked on completion.'),
          buildPlannedConcept('js-intervals', 'Intervals', 'Observe recurring timer execution and cleanup lifecycles.'),
          buildPlannedConcept('js-async', 'Asynchronous Programming', 'Trace the event loop, promises, and non-blocking tasks.'),
        ],
      },
    ],
  },
  {
    id: 'python',
    slug: 'python',
    number: '02',
    title: 'Python',
    tagline: 'Step-by-step program state, data structures, and control-flow visualization.',
    status: 'planned',
    accent: 'cyan',
    courses: [
      {
        id: 'python-foundations',
        title: 'Core Foundations',
        status: 'planned',
        summary: 'Variables, memory bindings, and conditional branching.',
        concepts: [
          buildPlannedConcept('py-variables', 'Variables', 'Inspect how names bind to values in memory.'),
          buildPlannedConcept('py-conditions', 'Conditions', 'Trace if / elif / else decision paths.'),
        ],
      },
      {
        id: 'python-data-functions',
        title: 'Lists & Functions',
        status: 'planned',
        summary: 'Ordered collections, list mutations, and reusable function frames.',
        concepts: [
          buildPlannedConcept('py-lists', 'Lists and List Methods', 'Watch indexing, slicing, append, and pop mutate a list.'),
          buildPlannedConcept('py-functions', 'Functions', 'Follow parameters, call stack frames, and return values.'),
        ],
      },
      {
        id: 'python-loops',
        title: 'Iteration & Loops',
        status: 'planned',
        summary: 'Step-by-step iteration across for, while, and nested loops.',
        concepts: [
          buildPlannedConcept('py-for-loops', 'For Loops', 'Step through sequence iteration one element at a time.'),
          buildPlannedConcept('py-while-loops', 'While Loops', 'Observe condition checks and loop termination.'),
          buildPlannedConcept('py-nested-loops', 'Nested Loops', 'Visualize outer and inner loop counters in 2D passes.'),
        ],
      },
    ],
  },
];

export function getAllSubjects(): SubjectDefinition[] {
  return subjects;
}

export function getReleasedSubjects(): SubjectDefinition[] {
  return subjects
    .filter((s) => s.status === 'available')
    .map((s) => ({
      ...s,
      courses: s.courses
        .filter((c) => c.status === 'available')
        .map((c) => ({
          ...c,
          concepts: c.concepts.filter((concept) => concept.status === 'available'),
        })),
    }))
    .filter((s) => s.courses.length > 0);
}

export function getSubjectById(subjectId: string): SubjectDefinition | undefined {
  return subjects.find((s) => s.id === subjectId || s.slug === subjectId);
}

export function getReleasedSubjectById(subjectId: string): SubjectDefinition | undefined {
  return getReleasedSubjects().find((s) => s.id === subjectId || s.slug === subjectId);
}

export function getAvailableConcepts(subjectId?: string): ConceptDefinition[] {
  const pool = subjectId ? subjects.filter((s) => s.id === subjectId) : subjects;
  return pool.flatMap((s) =>
    s.courses.flatMap((c) => c.concepts.filter((concept) => concept.status === 'available')),
  );
}

export function getConceptByLessonId(lessonId: string): {
  subject: SubjectDefinition;
  course: CourseDefinition;
  concept: ConceptDefinition;
} | undefined {
  for (const subject of subjects) {
    for (const course of subject.courses) {
      const concept = course.concepts.find((c) => c.lessonId === lessonId);
      if (concept) {
        return { subject, course, concept };
      }
    }
  }
  return undefined;
}

/**
 * Visualization-first curated concepts: removes introductory theory
 * ("What is HTML?", "What is CSS?", etc.) and repetitive syntax entries,
 * retaining only concepts where live visual interaction drives understanding.
 */
export const CURATED_LESSON_IDS = new Set<string>([
  // HTML (5)
  'html-html-document-structure',
  'semantic',
  'html-html-forms',
  'html-tables',
  'website-structuring-a-multi-section-website',
  // CSS Box Model & Sizing (4)
  'box-model-box-model-visualization',
  'box-model-content-box-versus-border-box',
  'box-model-margin-collapse',
  'sizing-overflow',
  // Cascade & Selectors (3)
  'selectors-specificity',
  'selectors-css-cascade',
  'selectors-pseudo-classes',
  // Flexbox (8)
  'flex-intro-main-axis',
  'flex-intro-cross-axis',
  'flex-direction',
  'flex-properties-justify-content',
  'flex-properties-align-items',
  'flex-properties-flex-wrap',
  'flex-sizing-flex-grow',
  'flex-sizing-flex-shrink',
  // CSS Grid (5)
  'grid-grid-template-columns',
  'grid-fractional-units',
  'grid-advanced-grid-template-areas',
  'grid-advanced-auto-fit',
  'grid-advanced-minmax',
  // Positioning & Stacking (4)
  'position-relative',
  'position-absolute',
  'position-sticky',
  'position-stacking-context',
  // Responsive Design (3)
  'responsive-media-queries',
  'responsive-breakpoints',
  'responsive-grid',
]);

export function isCuratedLessonId(lessonId: string): boolean {
  return CURATED_LESSON_IDS.has(lessonId);
}

export function getCuratedReleasedSubjects(): SubjectDefinition[] {
  return getReleasedSubjects()
    .map((subject) => ({
      ...subject,
      courses: subject.courses
        .map((course) => ({
          ...course,
          concepts: course.concepts.filter(
            (concept) => concept.lessonId !== null && CURATED_LESSON_IDS.has(concept.lessonId),
          ),
        }))
        .filter((course) => course.concepts.length > 0),
    }))
    .filter((subject) => subject.courses.length > 0);
}

export function getCuratedReleasedSubjectById(subjectId: string): SubjectDefinition | undefined {
  return getCuratedReleasedSubjects().find((s) => s.id === subjectId || s.slug === subjectId);
}
