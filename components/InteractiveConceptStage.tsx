'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { computeSpecificityDetailed, formatSpecificity } from '../app/css-cascade';
import {
  MeasurementStrip,
  RangeControl,
  SegmentedControl,
  SelectControl,
  ToggleControl,
} from './VisualizationEngine';
import { StackingContextStudio } from './StackingContextStudio';

type ConceptKind =
  | 'flex'
  | 'grid'
  | 'box'
  | 'margin-collapse'
  | 'overflow'
  | 'cascade'
  | 'pseudo'
  | 'position'
  | 'stacking'
  | 'responsive'
  | 'html-form'
  | 'html-tree';

function resolveConceptKind(title: string, group: string): ConceptKind {
  const t = title.toLowerCase();
  if (t.includes('stacking context') || t.includes('z-index')) return 'stacking';
  if (group === 'Positioning' || t === 'relative' || t === 'absolute' || t === 'sticky') return 'position';
  if (t.includes('overflow')) return 'overflow';
  if (t.includes('margin collapse')) return 'margin-collapse';
  if (t.includes('box model') || t.includes('border-box') || t.includes('box-sizing')) return 'box';
  if (t.includes('pseudo')) return 'pseudo';
  if (t.includes('specificity') || t.includes('cascade')) return 'cascade';
  if (group === 'Grid' || t.includes('grid') || t.includes('fraction') || t.includes('auto-fit') || t.includes('minmax')) {
    return group === 'Responsive' ? 'responsive' : 'grid';
  }
  if (group === 'Responsive' || t.includes('media quer') || t.includes('breakpoint')) return 'responsive';
  if (group === 'Flexbox' || t.includes('flex') || t.includes('axis') || t.includes('justify') || t.includes('align')) return 'flex';
  if (t.includes('form')) return 'html-form';
  return 'html-tree';
}

function LiveCodeSnippet({ code, label = 'GENERATED CSS' }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="ics-code-box">
      <div className="ics-code-head">
        <span>{label}</span>
        <button type="button" className="vistra-copy-btn" onClick={copy}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}

/* ---------- 1. FLEXBOX MINI-LAB ---------- */
function ConceptFlexStage({ title }: { title: string }) {
  const t = title.toLowerCase();
  const isWrapOrGrow = t.includes('wrap') || t.includes('grow') || t.includes('shrink');
  const [direction, setDirection] = useState<'row' | 'row-reverse' | 'column' | 'column-reverse'>(
    t.includes('cross') ? 'column' : 'row'
  );
  const [justify, setJustify] = useState(t.includes('justify') ? 'space-between' : 'flex-start');
  const [align, setAlign] = useState(t.includes('align') ? 'center' : 'stretch');
  const [wrap, setWrap] = useState<'nowrap' | 'wrap'>(t.includes('wrap') ? 'wrap' : 'nowrap');
  const [gap, setGap] = useState(12);
  const [grow, setGrow] = useState(t.includes('grow') ? 1 : 0);
  const [shrink, setShrink] = useState(t.includes('shrink') ? 0 : 1);
  const [selected, setSelected] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ container: 0, itemW: 0, itemH: 0, free: 0 });

  const measure = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const cs = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const isRow = !direction.startsWith('column');
    const pad = (parseFloat(isRow ? cs.paddingLeft : cs.paddingTop) || 0) +
      (parseFloat(isRow ? cs.paddingRight : cs.paddingBottom) || 0);
    const inner = Math.max(0, (isRow ? rect.width : rect.height) - pad);
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-ics-flex]'));
    const used = nodes.reduce((acc, n) => {
      const r = n.getBoundingClientRect();
      return acc + (isRow ? r.width : r.height);
    }, 0) + Math.max(0, nodes.length - 1) * gap;
    const sel = nodes[selected] ?? nodes[0];
    const sr = sel?.getBoundingClientRect();
    setM({
      container: Math.round(inner),
      itemW: Math.round(sr?.width ?? 0),
      itemH: Math.round(sr?.height ?? 0),
      free: Math.round(inner - used),
    });
  }, [direction, gap, selected]);

  useEffect(() => {
    const id = window.requestAnimationFrame(measure);
    const ro = stageRef.current && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (stageRef.current && ro) ro.observe(stageRef.current);
    return () => {
      window.cancelAnimationFrame(id);
      ro?.disconnect();
    };
  }, [measure, justify, align, wrap, grow, shrink]);

  const reset = () => {
    setDirection(t.includes('cross') ? 'column' : 'row');
    setJustify(t.includes('justify') ? 'space-between' : 'flex-start');
    setAlign(t.includes('align') ? 'center' : 'stretch');
    setWrap(t.includes('wrap') ? 'wrap' : 'nowrap');
    setGap(12);
    setGrow(t.includes('grow') ? 1 : 0);
    setShrink(t.includes('shrink') ? 0 : 1);
    setSelected(0);
  };

  const css = `.container {\n  display: flex;\n  flex-direction: ${direction};\n  flex-wrap: ${wrap};\n  justify-content: ${justify};\n  align-items: ${align};\n  gap: ${gap}px;\n}\n.item-${String(selected + 1).padStart(2, '0')} {\n  flex-grow: ${grow};\n  flex-shrink: ${shrink};\n}`;

  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head">
          <span>FLEX CONTROLS</span>
          <button type="button" className="ics-reset-btn" onClick={reset}><RotateCcw size={12} /> Reset</button>
        </div>
        <SelectControl label="flex-direction" value={direction} options={['row', 'row-reverse', 'column', 'column-reverse']} onChange={(v) => setDirection(v as typeof direction)} />
        <SelectControl label="justify-content" value={justify} options={['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']} onChange={setJustify} />
        <SelectControl label="align-items" value={align} options={['stretch', 'flex-start', 'center', 'flex-end']} onChange={setAlign} />
        <SegmentedControl label="flex-wrap" value={wrap} options={['nowrap', 'wrap']} onChange={(v) => setWrap(v as typeof wrap)} />
        <RangeControl label="gap" value={gap} min={0} max={32} onChange={setGap} />
        {isWrapOrGrow && (
          <>
            <RangeControl label={`flex-grow (Item 0${selected + 1})`} value={grow} min={0} max={3} unit="" onChange={setGrow} />
            <RangeControl label={`flex-shrink (Item 0${selected + 1})`} value={shrink} min={0} max={2} unit="" onChange={setShrink} />
          </>
        )}
      </div>

      <div className="ics-main">
        <div className="ics-stage-meta">
          <span>MAIN AXIS: {direction.startsWith('row') ? 'HORIZONTAL' : 'VERTICAL'}</span>
          <span>Click any item to inspect</span>
        </div>
        <div
          ref={stageRef}
          className="ics-flex-stage"
          style={{
            display: 'flex',
            flexDirection: direction,
            flexWrap: wrap,
            justifyContent: justify,
            alignItems: align,
            gap: `${gap}px`,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              data-ics-flex={i}
              onClick={() => setSelected(i)}
              className={`ics-item ${selected === i ? 'is-selected' : ''}`}
              style={
                selected === i
                  ? { flexGrow: grow, flexShrink: shrink, flexBasis: t.includes('shrink') ? '150px' : 'auto', minHeight: align === 'stretch' ? undefined : 54 + i * 8 }
                  : { flexBasis: t.includes('shrink') ? '150px' : 'auto', minHeight: align === 'stretch' ? undefined : 54 + i * 8 }
              }
            >
              <strong>0{i + 1}</strong>
              <small>{selected === i ? 'Selected' : 'Item'}</small>
            </button>
          ))}
        </div>

        <MeasurementStrip
          metrics={[
            { label: 'Container Axis Inner', value: `${m.container}px` },
            { label: `Item 0${selected + 1} Size`, value: `${m.itemW} × ${m.itemH}px`, accent: 'cyan' },
            { label: m.free >= 0 ? 'Free Main Space' : 'Overflow', value: `${m.free >= 0 ? '+' : ''}${m.free}px`, accent: m.free < 0 ? 'violet' : 'cyan' },
          ]}
        />
        <LiveCodeSnippet code={css} />
      </div>
    </div>
  );
}

/* ---------- 2. GRID ALIGNMENT & MEASUREMENT STAGE ---------- */
function ConceptGridStage({ title }: { title: string }) {
  const t = title.toLowerCase();
  const isAreas = t.includes('area');
  const [cols, setCols] = useState(
    t.includes('auto-fit')
      ? 'repeat(auto-fit, minmax(110px, 1fr))'
      : t.includes('minmax')
      ? 'repeat(3, minmax(0, 1fr))'
      : t.includes('fraction')
      ? '1fr 2fr 1fr'
      : 'repeat(3, 1fr)'
  );
  const [gap, setGap] = useState(12);
  const [justifyItems, setJustifyItems] = useState('stretch');
  const [alignItems, setAlignItems] = useState('stretch');
  const [selected, setSelected] = useState(0);
  const [justifySelf, setJustifySelf] = useState('stretch');
  const [alignSelf, setAlignSelf] = useState('stretch');

  const gridRef = useRef<HTMLDivElement>(null);
  const [gm, setGm] = useState({ tracks: [] as string[], selW: 0, selH: 0, cW: 0 });

  const measure = useCallback(() => {
    const el = gridRef.current;
    if (!el) return;
    const cs = window.getComputedStyle(el);
    const tracks = cs.gridTemplateColumns
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((v) => `${Math.round(parseFloat(v) || 0)}px`);
    const nodes = el.querySelectorAll<HTMLElement>('[data-ics-grid]');
    const target = nodes[selected] ?? nodes[0];
    const r = target?.getBoundingClientRect();
    setGm({
      tracks,
      selW: Math.round(r?.width ?? 0),
      selH: Math.round(r?.height ?? 0),
      cW: Math.round(el.getBoundingClientRect().width),
    });
  }, [selected]);

  useEffect(() => {
    const id = window.requestAnimationFrame(measure);
    const ro = gridRef.current && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (gridRef.current && ro) ro.observe(gridRef.current);
    return () => {
      window.cancelAnimationFrame(id);
      ro?.disconnect();
    };
  }, [measure, cols, gap, justifyItems, alignItems, justifySelf, alignSelf]);

  const reset = () => {
    setCols(t.includes('auto-fit') ? 'repeat(auto-fit, minmax(110px, 1fr))' : t.includes('fraction') ? '1fr 2fr 1fr' : 'repeat(3, 1fr)');
    setGap(12);
    setJustifyItems('stretch');
    setAlignItems('stretch');
    setJustifySelf('stretch');
    setAlignSelf('stretch');
    setSelected(0);
  };

  const areas = isAreas ? '"header header" "sidebar main" "footer footer"' : undefined;
  const css = `.grid {\n  display: grid;\n  grid-template-columns: ${isAreas ? '160px 1fr' : cols};\n${isAreas ? '  grid-template-areas:\n    "header header"\n    "sidebar main"\n    "footer footer";\n' : ''}  justify-items: ${justifyItems};\n  align-items: ${alignItems};\n  gap: ${gap}px;\n}\n.item-${String(selected + 1).padStart(2, '0')} {\n  justify-self: ${justifySelf};\n  align-self: ${alignSelf};\n}`;

  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head">
          <span>GRID CONTROLS</span>
          <button type="button" className="ics-reset-btn" onClick={reset}><RotateCcw size={12} /> Reset</button>
        </div>
        {!isAreas && (
          <SelectControl
            label="grid-template-columns"
            value={cols}
            options={[
              'repeat(3, 1fr)',
              '1fr 2fr 1fr',
              'repeat(3, minmax(0, 1fr))',
              'repeat(auto-fit, minmax(110px, 1fr))',
              'repeat(2, 1fr)',
            ]}
            onChange={setCols}
          />
        )}
        <SelectControl label="justify-items" value={justifyItems} options={['stretch', 'start', 'center', 'end']} onChange={setJustifyItems} />
        <SelectControl label="align-items" value={alignItems} options={['stretch', 'start', 'center', 'end']} onChange={setAlignItems} />
        <RangeControl label="gap" value={gap} min={0} max={28} onChange={setGap} />
        <SegmentedControl label={`justify-self (0${selected + 1})`} value={justifySelf} options={['stretch', 'start', 'center', 'end']} onChange={setJustifySelf} />
        <SegmentedControl label={`align-self (0${selected + 1})`} value={alignSelf} options={['stretch', 'start', 'center', 'end']} onChange={setAlignSelf} />
      </div>

      <div className="ics-main">
        <div className="viz-track-readout">
          <span>TRACK WIDTHS:</span>
          {gm.tracks.map((w, i) => <code key={`${w}-${i}`}>Col {i + 1}: {w}</code>)}
        </div>
        <div
          ref={gridRef}
          className="ics-grid-stage"
          style={{
            display: 'grid',
            gridTemplateColumns: isAreas ? '160px 1fr' : cols,
            gridTemplateRows: isAreas ? '56px 120px 48px' : 'repeat(2, 86px)',
            gridTemplateAreas: areas,
            justifyItems,
            alignItems,
            gap: `${gap}px`,
          }}
        >
          {(isAreas ? ['header', 'sidebar', 'main', 'footer'] : ['01', '02', '03', '04', '05', '06']).map((label, i) => (
            <button
              key={label}
              type="button"
              data-ics-grid={i}
              onClick={() => setSelected(i)}
              className={`ics-item ${selected === i ? 'is-selected' : ''}`}
              style={{
                gridArea: isAreas ? label : undefined,
                justifySelf: selected === i ? justifySelf : undefined,
                alignSelf: selected === i ? alignSelf : undefined,
              }}
            >
              <strong>{label}</strong>
            </button>
          ))}
        </div>

        <MeasurementStrip
          metrics={[
            { label: 'Grid Container Width', value: `${gm.cW}px` },
            { label: `Selected Item Size`, value: `${gm.selW} × ${gm.selH}px`, accent: 'cyan' },
            { label: 'Self Alignment', value: `${justifySelf} / ${alignSelf}`, accent: 'violet' },
          ]}
        />
        <LiveCodeSnippet code={css} />
      </div>
    </div>
  );
}

/* ---------- 3. BOX MODEL / MARGIN COLLAPSE / OVERFLOW ---------- */
function ConceptBoxOrOverflow({ kind }: { kind: 'box' | 'margin-collapse' | 'overflow' }) {
  const [sizing, setSizing] = useState<'border-box' | 'content-box'>('border-box');
  const [width, setWidth] = useState(220);
  const [padding, setPadding] = useState(20);
  const [border, setBorder] = useState(4);
  const [margin, setMargin] = useState(16);
  const [overflowMode, setOverflowMode] = useState<'visible' | 'hidden' | 'scroll' | 'auto'>('auto');
  const [marginA, setMarginA] = useState(24);
  const [marginB, setMarginB] = useState(16);

  const boxRef = useRef<HTMLDivElement>(null);
  const ovRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState({ w: 0, h: 0, sw: 0, cw: 0 });

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (kind === 'box' && boxRef.current) {
        const r = boxRef.current.getBoundingClientRect();
        setRect((p) => ({ ...p, w: Math.round(r.width), h: Math.round(r.height) }));
      }
      if (kind === 'overflow' && ovRef.current) {
        setRect((p) => ({
          ...p,
          sw: ovRef.current?.scrollWidth ?? 0,
          cw: ovRef.current?.clientWidth ?? 0,
        }));
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [kind, sizing, width, padding, border, margin, overflowMode]);

  if (kind === 'overflow') {
    return (
      <div className="ics-shell">
        <div className="ics-controls">
          <div className="ics-controls-head"><span>OVERFLOW CONTROLS</span></div>
          <SegmentedControl label="overflow-x" value={overflowMode} options={['visible', 'hidden', 'scroll', 'auto']} onChange={(v) => setOverflowMode(v as typeof overflowMode)} />
          <RangeControl label="container width" value={width} min={150} max={340} onChange={setWidth} />
        </div>
        <div className="ics-main">
          <div className="ics-overflow-wrap">
            <div ref={ovRef} className="ics-overflow-box" style={{ width, overflowX: overflowMode }}>
              <code>https://vistra.dev/experiments/unbreakable-layout-overflow-measurement-token</code>
            </div>
          </div>
          <MeasurementStrip
            metrics={[
              { label: 'clientWidth (Container)', value: `${rect.cw}px` },
              { label: 'scrollWidth (Content)', value: `${rect.sw}px`, accent: 'violet' },
              { label: 'Horizontal Delta', value: `${Math.max(0, rect.sw - rect.cw)}px`, accent: rect.sw > rect.cw ? 'cyan' : 'neutral' },
            ]}
          />
          <LiveCodeSnippet code={`.card {\n  width: ${width}px;\n  overflow-x: ${overflowMode};\n}`} />
        </div>
      </div>
    );
  }

  if (kind === 'margin-collapse') {
    const collapsed = Math.max(marginA, marginB);
    return (
      <div className="ics-shell">
        <div className="ics-controls">
          <div className="ics-controls-head"><span>MARGIN COLLAPSE</span></div>
          <RangeControl label="Box A margin-bottom" value={marginA} min={0} max={48} onChange={setMarginA} />
          <RangeControl label="Box B margin-top" value={marginB} min={0} max={48} onChange={setMarginB} />
        </div>
        <div className="ics-main">
          <div className="ics-collapse-stage">
            <div className="ics-collapse-box" style={{ marginBottom: marginA }}>Box A (margin-bottom: {marginA}px)</div>
            <div className="ics-collapse-gap">Collapsed gap = max({marginA}, {marginB}) = <strong>{collapsed}px</strong></div>
            <div className="ics-collapse-box" style={{ marginTop: marginB }}>Box B (margin-top: {marginB}px)</div>
          </div>
          <MeasurementStrip
            metrics={[
              { label: 'Naive Sum', value: `${marginA + marginB}px` },
              { label: 'Actual Collapsed Gap', value: `${collapsed}px`, accent: 'cyan' },
            ]}
          />
        </div>
      </div>
    );
  }

  const contentW = sizing === 'border-box' ? Math.max(20, width - padding * 2 - border * 2) : width;
  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head"><span>BOX MODEL</span></div>
        <SegmentedControl label="box-sizing" value={sizing} options={['border-box', 'content-box']} onChange={(v) => setSizing(v as typeof sizing)} />
        <RangeControl label="width" value={width} min={140} max={320} onChange={setWidth} />
        <RangeControl label="padding" value={padding} min={0} max={40} onChange={setPadding} />
        <RangeControl label="border-width" value={border} min={0} max={16} onChange={setBorder} />
        <RangeControl label="margin" value={margin} min={0} max={32} onChange={setMargin} />
      </div>
      <div className="ics-main">
        <div className="box-model-stage">
          <div className="box-margin-layer" style={{ padding: margin }}>
            <span className="layer-caption">MARGIN {margin}px</span>
            <div ref={boxRef} className="box-border-layer" style={{ width, boxSizing: sizing, padding, borderWidth: border, borderStyle: 'solid' }}>
              <span className="layer-caption">PADDING {padding}px · BORDER {border}px</span>
              <div className="box-content-layer" style={{ width: '100%', padding: '16px 8px' }}>
                Content ({contentW}px)
              </div>
            </div>
          </div>
        </div>
        <MeasurementStrip
          metrics={[
            { label: 'Declared width', value: `${width}px` },
            { label: 'Computed Content Width', value: `${contentW}px`, accent: 'violet' },
            { label: 'Rendered Border Box (DOM)', value: `${rect.w} × ${rect.h}px`, accent: 'cyan' },
          ]}
        />
        <LiveCodeSnippet code={`.card {\n  box-sizing: ${sizing};\n  width: ${width}px;\n  padding: ${padding}px;\n  border: ${border}px solid #7657E8;\n  margin: ${margin}px;\n}`} />
      </div>
    </div>
  );
}

/* ---------- 4. CASCADE & SPECIFICITY / POSITIONING / RESPONSIVE / HTML ---------- */
function ConceptCascadeStage() {
  const [selector, setSelector] = useState('#hero.card .title');
  const [important, setImportant] = useState(false);
  const spec = useMemo(() => computeSpecificityDetailed(selector), [selector]);
  const classSpec = computeSpecificityDetailed('.title');
  const customWins = important || (spec.valid && (spec.specificity[0] > 0 || spec.specificity[1] >= classSpec.specificity[1]));

  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head"><span>CASCADE RESOLVER</span></div>
        <label className="viz-control">
          <div className="viz-control-head">
            <span>Custom selector</span>
            <code>{spec.valid ? formatSpecificity(spec.specificity) : 'invalid'}</code>
          </div>
          <input value={selector} onChange={(e) => setSelector(e.target.value)} />
        </label>
        <ToggleControl label="Add !important to .title" checked={important} onChange={(v) => setImportant(v)} />
      </div>
      <div className="ics-main">
        <div className="demo-cascade-scene">
          <i style={!important && customWins ? { borderColor: '#67D5E8', color: '#67D5E8', background: 'rgba(103, 213, 232, 0.12)' } : undefined}>
            Rule A: <code>{selector || '(empty)'}</code> · Specificity {spec.valid ? formatSpecificity(spec.specificity) : '—'}
          </i>
          <i style={important || !customWins ? { borderColor: '#67D5E8', color: '#67D5E8', background: 'rgba(103, 213, 232, 0.12)' } : undefined}>
            Rule B: <code>.title</code> {important ? '!important ' : ''}· Specificity {formatSpecificity(classSpec.specificity)}
          </i>
          <strong style={{ color: important || !customWins ? '#A78BFA' : '#67D5E8' }}>
            Winner: {important ? 'Rule B (!important overrides specificity)' : customWins ? 'Rule A (higher or later specificity)' : 'Rule B'}
          </strong>
        </div>
      </div>
    </div>
  );
}

function ConceptPositionStage({ title }: { title: string }) {
  const init = title.toLowerCase().includes('absolute')
    ? 'absolute'
    : title.toLowerCase().includes('sticky')
    ? 'sticky'
    : 'relative';
  const [position, setPosition] = useState<'static' | 'relative' | 'absolute' | 'sticky'>(init);
  const [parentRelative, setParentRelative] = useState(true);
  const [top, setTop] = useState(14);
  const [left, setLeft] = useState(20);
  const parentRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ dx: 0, dy: 0 });

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const pr = parentRef.current?.getBoundingClientRect();
      const tr = targetRef.current?.getBoundingClientRect();
      if (pr && tr) setOffset({ dx: Math.round(tr.left - pr.left), dy: Math.round(tr.top - pr.top) });
    });
    return () => window.cancelAnimationFrame(id);
  }, [position, parentRelative, top, left]);

  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head"><span>POSITIONING</span></div>
        <SegmentedControl label="position" value={position} options={['static', 'relative', 'absolute', 'sticky']} onChange={(v) => setPosition(v as typeof position)} />
        <ToggleControl label="Parent position: relative" checked={parentRelative} onChange={setParentRelative} />
        <RangeControl label="top" value={top} min={0} max={90} onChange={setTop} />
        <RangeControl label="left" value={left} min={0} max={140} onChange={setLeft} />
      </div>
      <div className="ics-main">
        <div className="position-scroll-stage" style={{ height: 220 }}>
          <div className="position-scroll-content">
            <div ref={parentRef} className="position-ancestor" style={{ position: parentRelative ? 'relative' : 'static', minHeight: 150 }}>
              <span className="ancestor-label">Containing parent ({parentRelative ? 'relative' : 'static'})</span>
              <div className="position-placeholder">Flow slot</div>
              <div ref={targetRef} className={`positioning-target position-${position}`} style={position === 'static' ? undefined : { top, left }}>
                <strong>Target</strong>
                <small>{position}</small>
              </div>
            </div>
            <div className="position-filler" />
          </div>
        </div>
        <MeasurementStrip
          metrics={[
            { label: 'Offset from Parent (x · y)', value: `${offset.dx}px · ${offset.dy}px`, accent: 'cyan' },
            { label: 'Containing Block', value: parentRelative ? '.parent (relative)' : 'Initial block', accent: 'violet' },
          ]}
        />
      </div>
    </div>
  );
}

function ConceptResponsiveStage() {
  const [width, setWidth] = useState(380);
  const [bp, setBp] = useState(640);
  const active = width >= bp;
  const cols = active ? 3 : 1;
  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head"><span>VIEWPORT &amp; BREAKPOINT</span></div>
        <RangeControl label="Container width" value={width} min={260} max={820} onChange={setWidth} />
        <RangeControl label="@media min-width" value={bp} min={400} max={760} onChange={setBp} />
      </div>
      <div className="ics-main">
        <div className="ics-resp-frame" style={{ width: `min(100%, ${width}px)` }}>
          <div className="ics-resp-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {['Card 01', 'Card 02', 'Card 03'].map((c) => <div key={c} className="ics-item">{c}</div>)}
          </div>
        </div>
        <MeasurementStrip
          metrics={[
            { label: 'Viewport Width', value: `${width}px` },
            { label: `@media (min-width: ${bp}px)`, value: active ? 'MATCHED (3 cols)' : 'INACTIVE (1 col)', accent: 'cyan' },
          ]}
        />
      </div>
    </div>
  );
}

function ConceptHtmlStage({ mode }: { mode: 'html-form' | 'html-tree' }) {
  const [inputType, setInputType] = useState<'email' | 'password' | 'date' | 'range'>('email');
  const [required, setRequired] = useState(true);
  const [includeNav, setIncludeNav] = useState(true);
  const [includeAside, setIncludeAside] = useState(false);

  if (mode === 'html-form') {
    return (
      <div className="ics-shell">
        <div className="ics-controls">
          <div className="ics-controls-head"><span>FORM ATTRIBUTES</span></div>
          <SegmentedControl label="input type" value={inputType} options={['email', 'password', 'date', 'range']} onChange={(v) => setInputType(v as typeof inputType)} />
          <ToggleControl label="required" checked={required} onChange={setRequired} />
        </div>
        <div className="ics-main">
          <form className="ics-html-preview" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="ics-demo-input">Account {inputType} (bound via <code>for=&quot;account-field&quot;</code>)</label>
            <input id="ics-demo-input" type={inputType} required={required} placeholder={`Enter ${inputType}...`} />
            <button type="submit">Validate &amp; Submit</button>
          </form>
          <LiveCodeSnippet label="HTML MARKUP" code={`<label for="account-field">Account ${inputType}</label>\n<input id="account-field" type="${inputType}"${required ? ' required' : ''} />`} />
        </div>
      </div>
    );
  }

  return (
    <div className="ics-shell">
      <div className="ics-controls">
        <div className="ics-controls-head"><span>DOM LANDMARKS</span></div>
        <ToggleControl label="Include <nav>" checked={includeNav} onChange={setIncludeNav} />
        <ToggleControl label="Include <aside>" checked={includeAside} onChange={setIncludeAside} />
      </div>
      <div className="ics-main">
        <div className="demo-tree-scene">
          <strong>&lt;body&gt;</strong>
          <div>
            <strong>&lt;header&gt;</strong>
            {includeNav && <span>└─ &lt;nav&gt; (Site links)</span>}
          </div>
          <div>
            <strong>&lt;main&gt;</strong>
            <span>├─ &lt;article&gt; · &lt;h1&gt; · &lt;p&gt;</span>
            {includeAside && <span>└─ &lt;aside&gt; (Related notes)</span>}
          </div>
        </div>
        <LiveCodeSnippet label="SEMANTIC DOM" code={`<header>${includeNav ? '\n  <nav>...</nav>' : ''}\n</header>\n<main>\n  <article>...</article>${includeAside ? '\n  <aside>...</aside>' : ''}\n</main>`} />
      </div>
    </div>
  );
}

export function InteractiveConceptStage({ title, group }: { title: string; group: string }) {
  const kind = resolveConceptKind(title, group);
  if (kind === 'flex') return <ConceptFlexStage title={title} />;
  if (kind === 'grid') return <ConceptGridStage title={title} />;
  if (kind === 'box' || kind === 'margin-collapse' || kind === 'overflow') {
    return <ConceptBoxOrOverflow kind={kind} />;
  }
  if (kind === 'stacking') return <StackingContextStudio />;
  if (kind === 'position') return <ConceptPositionStage title={title} />;
  if (kind === 'cascade' || kind === 'pseudo') return <ConceptCascadeStage />;
  if (kind === 'responsive') return <ConceptResponsiveStage />;
  return <ConceptHtmlStage mode={kind} />;
}
