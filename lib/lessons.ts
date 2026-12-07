import { curriculum, topicGroup } from '../app/curriculum';

export type Lesson = {
  id: string;
  title: string;
  group: string;
  time: string;
  level: string;
  description: string;
  concept: string;
  example: string;
  takeaway: string;
};

export const featuredLessons: Lesson[] = [
  { id:'semantic', title:'Semantic HTML', group:'HTML', time:'12 min', level:'Foundations', description:'Give your page meaningful structure with elements that describe what each section does.', concept:'Semantic elements tell browsers, assistive technologies and other developers what a part of your page represents. Use them instead of choosing every element just for its appearance.', example:'<header>\n  <h1>My portfolio</h1>\n</header>\n<main>\n  <article>\n    <h2>About me</h2>\n    <p>I build for the web.</p>\n  </article>\n</main>\n<footer>Made with care</footer>', takeaway:'Choose an element for its meaning first. CSS controls how it looks.' },
  { id:'forms', title:'Forms & inputs', group:'HTML', time:'15 min', level:'Foundations', description:'Collect information with labels, inputs, buttons and helpful form structure.', concept:'A form groups controls that collect user input. Connect each label to its input with the for and id attributes so the form is easier to use with a mouse, keyboard or screen reader.', example:'<form>\n  <label for="email">Email</label>\n  <input id="email" type="email"\n    placeholder="you@example.com" />\n  <button type="submit">Join</button>\n</form>', takeaway:'Every input should have a clear, programmatically connected label.' },
  { id:'box-model', title:'The CSS box model', group:'CSS', time:'10 min', level:'Foundations', description:'Understand content, padding, border and margin — the building blocks of spacing.', concept:'Every element is a rectangular box. Content sits inside padding, then border, then margin outside. With box-sizing: border-box, declared width includes padding and border.', example:'.card {\n  width: 280px;\n  padding: 24px;\n  border: 2px solid #d8dce5;\n  margin: 16px;\n  box-sizing: border-box;\n}', takeaway:'Use border-box to make sizing more predictable.' },
  { id:'flex-direction', title:'Flex direction', group:'Flexbox', time:'12 min', level:'Layout', description:'Choose the main axis and arrange items in a row or a column.', concept:'Flexbox is a one-dimensional layout system. flex-direction decides the main axis: row flows horizontally and column flows vertically. The cross axis is perpendicular to the main axis.', example:'.container {\n  display: flex;\n  flex-direction: row;\n  gap: 12px;\n}', takeaway:'The main axis follows flex-direction; the cross axis runs across it.' },
  { id:'justify', title:'Justify content', group:'Flexbox', time:'10 min', level:'Layout', description:'Distribute free space along the main axis.', concept:'justify-content positions and distributes flex items along the main axis. Its result changes when you change flex-direction because the main axis changes too.', example:'.container {\n  display: flex;\n  justify-content: space-between;\n}', takeaway:'Think “main axis” rather than always thinking horizontal.' },
  { id:'align', title:'Align items', group:'Flexbox', time:'10 min', level:'Layout', description:'Align items across the cross axis of a flex container.', concept:'align-items controls how items line up on the cross axis. For a row, that is usually vertical. For a column, that is usually horizontal.', example:'.container {\n  display: flex;\n  align-items: center;\n  min-height: 180px;\n}', takeaway:'justify-content = main axis. align-items = cross axis.' },
  { id:'grow-shrink', title:'Grow, shrink & basis', group:'Flexbox', time:'16 min', level:'Layout', description:'Control how flex items share available space and respond when space is tight.', concept:'flex-grow distributes positive free space. flex-shrink controls how items reduce when there is not enough room. flex-basis sets the starting size before free space is distributed.', example:'.item { flex: 1 1 180px; }\n.featured { flex-grow: 2; }', takeaway:'The shorthand is flex: grow shrink basis.' },
  { id:'grid-columns', title:'Grid columns & rows', group:'Grid', time:'14 min', level:'Layout', description:'Create two-dimensional layouts with explicit columns and rows.', concept:'CSS Grid lets you define rows and columns together. The fr unit shares available space proportionally. repeat() keeps repeated tracks concise.', example:'.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}', takeaway:'Use Grid when you need control over rows and columns together.' },
  { id:'responsive-grid', title:'Responsive grid', group:'Responsive', time:'12 min', level:'Responsive', description:'Build layouts that adapt to available width without hard-coding every breakpoint.', concept:'auto-fit with minmax() lets Grid create as many columns as comfortably fit. Each column can shrink to a minimum and grow to fill remaining space.', example:'.cards {\n  display: grid;\n  grid-template-columns:\n    repeat(auto-fit, minmax(220px, 1fr));\n  gap: 20px;\n}', takeaway:'minmax() + auto-fit is a powerful starting point for responsive card grids.' },
];

export const lessons: Lesson[] = curriculum.flatMap((module) =>
  module.topics.map((title) => {
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const featured = featuredLessons.find(
      (item) => item.id === id || item.title.toLowerCase() === title.toLowerCase(),
    );
    return featured
      ? { ...featured, group: topicGroup(module.id) }
      : {
          id: `${module.id}-${id}`,
          title,
          group: topicGroup(module.id),
          time: 'Explore',
          level: module.title.split('·').slice(1).join('·').trim(),
          description: `Explore ${title.toLowerCase()} and see how it shapes a real web page.`,
          concept: `${title} is one of the building blocks used to create and style websites. Try the example, then change a value in the playground to observe what changes.`,
          example:
            topicGroup(module.id) === 'HTML'
              ? `<section>\n  <h2>${title}</h2>\n  <p>Build something for the web.</p>\n</section>`
              : `.example {\n  ${title.includes('gap') ? 'gap: 16px;' : title.toLowerCase().replace(/ /g, '-') + ': initial;'}\n}`,
          takeaway: `Change one value at a time to understand how ${title.toLowerCase()} affects the result.`,
        };
  }),
);

export const normalizeSavedIds = (values: unknown): string[] =>
  Array.isArray(values)
    ? [
        ...new Set(
          values.flatMap((value) => {
            if (typeof value !== 'string') return [];
            const exact = lessons.find((item) => item.id === value);
            if (exact) return [exact.id];
            const normalizedTitle = (title: string) =>
              title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            const normalizedValue = normalizedTitle(value);
            const previousId = lessons.find(
              (item) =>
                normalizedTitle(item.title) === normalizedValue ||
                item.id.endsWith(`-${normalizedValue}`),
            );
            return previousId ? [previousId.id] : [];
          }),
        ),
      ]
    : [];
