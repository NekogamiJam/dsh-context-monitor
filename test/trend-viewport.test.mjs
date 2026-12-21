// Trend viewport tests for dsh-context-monitor client.js.
// The zoom/pan math is extracted verbatim from client.js between the
// dcm-trend-view markers and executed here as pure functions; the wiring
// (pointer capture, non-passive wheel, shared viewport) is asserted on source.
// Run: node --test test/trend-viewport.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const mathStart = source.indexOf('/* dcm-trend-view:start');
const mathEnd = source.indexOf('/* dcm-trend-view:end');
assert.ok(mathStart > 0 && mathEnd > mathStart, 'trend-view math block is present');
const math = source.slice(mathStart, mathEnd);
const api = new Function(`${math}; return {TREND_DEFAULT_SAMPLES,TREND_MIN_SAMPLES,trendEffectiveView,trendClampView,trendZoomView,trendPanView,trendWheelFactor,trendPinchFactor,trendHoverIndex};`)();
const { TREND_DEFAULT_SAMPLES, TREND_MIN_SAMPLES, trendEffectiveView, trendClampView, trendZoomView, trendPanView, trendWheelFactor, trendPinchFactor, trendHoverIndex } = api;

const spanOf = view => view.end - view.start;
const inBounds = (view, total) => {
  assert.ok(Number.isInteger(view.start) && Number.isInteger(view.end), 'viewport edges are integers');
  assert.ok(view.start >= 0, `start ${view.start} >= 0`);
  assert.ok(view.end <= total - 1, `end ${view.end} <= ${total - 1}`);
  assert.ok(view.end >= view.start, `end ${view.end} >= start ${view.start}`);
  assert.ok(spanOf(view) <= total - 1, `span ${spanOf(view)} <= ${total - 1}`);
  assert.ok(spanOf(view) >= Math.min(TREND_MIN_SAMPLES, total - 1), `span ${spanOf(view)} >= zoom floor`);
};

// ---------------- trendEffectiveView ----------------
test('default view follows the newest samples with the default width', () => {
  const full = trendEffectiveView(null, TREND_DEFAULT_SAMPLES);
  assert.deepEqual(full, { start: 0, end: TREND_DEFAULT_SAMPLES - 1, follow: true });
  // The formula stays "last N" even if a future model cap grows past 600.
  const grown = trendEffectiveView(null, 1500);
  assert.deepEqual(grown, { start: 1500 - TREND_DEFAULT_SAMPLES, end: 1499, follow: true });
  assert.deepEqual(trendEffectiveView(null, 3), { start: 0, end: 2, follow: true });
});

test('the default 600-point view can zoom out to all samples or pan to the oldest 600', () => {
  const total = 1500;
  assert.deepEqual(trendZoomView(null, 3, .5, total), { start: 0, end: 1499, follow: true });
  const oldest = trendPanView(null, -1500, total);
  assert.deepEqual(oldest, { start: 0, end: 599, follow: false });
  assert.deepEqual(trendPanView(oldest, 1500, total), trendEffectiveView(null, total));
});

test('degenerate totals stay safe', () => {
  assert.deepEqual(trendEffectiveView(null, 0), { start: 0, end: -1, follow: true });
  assert.deepEqual(trendEffectiveView(null, 1), { start: 0, end: 0, follow: true });
  assert.deepEqual(trendZoomView(null, 2, .5, 0), { start: 0, end: -1, follow: true });
  assert.deepEqual(trendPanView(null, 40, 1), { start: 0, end: 0, follow: true });
  assert.deepEqual(trendZoomView(null, .5, .5, 1), { start: 0, end: 0, follow: true });
});

test('a following view keeps its width pinned to the newest sample', () => {
  const view = { start: 590, end: 599, follow: true };
  const grown = trendEffectiveView(view, 610);
  assert.deepEqual(grown, { start: 600, end: 609, follow: true });
  // Width larger than the history collapses to the full window.
  assert.deepEqual(trendEffectiveView({ start: 0, end: 5000, follow: true }, 600), { start: 0, end: 599, follow: true });
});

test('manual views are clamped into history with the zoom floor applied', () => {
  const clamped = trendClampView({ start: -10, end: 5, follow: false }, 100);
  assert.deepEqual(clamped, { start: 0, end: 15, follow: false });
  const tiny = trendClampView({ start: 10, end: 12, follow: false }, 600);
  assert.equal(spanOf(tiny), TREND_MIN_SAMPLES);
  assert.ok(tiny.start <= 10 && tiny.end >= 12, 'recentering keeps the requested window reachable');
  assert.ok(Math.abs((tiny.start + tiny.end) / 2 - 11) <= 1, 'recentering preserves the window centre');
  assert.deepEqual(trendClampView({ start: NaN, end: 5, follow: false }, 100), { start: 0, end: 99, follow: true });
});

// ---------------- trendZoomView ----------------
test('manual zoom keeps the sample under the anchor stationary', () => {
  const view = { start: 100, end: 199, follow: false };
  const right = trendZoomView(view, .5, 1, 600);
  assert.equal(right.end, 199, 'anchor at the right edge pins the last visible sample');
  assert.equal(spanOf(right), 50);
  assert.equal(right.follow, false);
  const left = trendZoomView(view, .5, 0, 600);
  assert.equal(left.start, 100, 'anchor at the left edge pins the first visible sample');
  assert.equal(spanOf(left), 50);
});

test('zooming a following view is pointer-centric: zoom-out follows, zoom-in away from the right edge detaches', () => {
  // Zoom out: more history shows while the newest sample stays pinned.
  const widened = trendZoomView({ start: 550, end: 599, follow: true }, 2, .5, 600);
  assert.deepEqual(widened, { start: 501, end: 599, follow: true }, 'span 49 -> 98, newest sample pinned, still following');
  // Zooming out to the whole history keeps following, too.
  assert.deepEqual(trendZoomView({ start: 300, end: 599, follow: true }, 4, .5, 600), { start: 0, end: 599, follow: true });
  // A neutral zoom is a no-op and preserves the following state.
  assert.deepEqual(trendZoomView({ start: 550, end: 599, follow: true }, 1, .3, 600), { start: 550, end: 599, follow: true });
  // Zoom in at the right edge: the newest sample is the anchor, follow survives.
  assert.deepEqual(trendZoomView({ start: 590, end: 599, follow: true }, .5, 1, 600), { start: 594, end: 599, follow: true });
  // Zoom in away from the right edge detaches into a manual, anchored window.
  const zoomed = trendZoomView({ start: 590, end: 599, follow: true }, .5, .5, 600);
  assert.deepEqual(zoomed, { start: 592, end: 597, follow: false }, 'span 9 -> 5 around the pointer');
  // Rounding that leaves the newest sample visible keeps following, too.
  assert.deepEqual(trendZoomView({ start: 588, end: 599, follow: true }, .5, .9, 600), { start: 593, end: 599, follow: true });
  assert.deepEqual(trendZoomView({ start: 588, end: 599, follow: true }, .5, .8, 600), { start: 592, end: 598, follow: false }, 'an interior right edge detaches');
});

test('zoom clamps the resulting span to the history bounds; the factor itself is unbounded here', () => {
  const full = trendZoomView({ start: 100, end: 499, follow: false }, 100, .5, 600);
  assert.deepEqual(full, { start: 0, end: 599, follow: false });
  const grown = trendZoomView({ start: 100, end: 199, follow: false }, 8, .5, 600);
  assert.deepEqual(grown, { start: 0, end: 599, follow: false }, 'the history cap binds for huge factors');
  const shrunk = trendZoomView({ start: 100, end: 599, follow: false }, .001, .5, 600);
  assert.equal(spanOf(shrunk), TREND_MIN_SAMPLES, 'the zoom floor binds for tiny factors');
  assert.equal(spanOf(trendZoomView({ start: 100, end: 199, follow: false }, 1, .5, 600)), 99, 'neutral factor keeps the span');
  inBounds(trendZoomView({ start: 100, end: 199, follow: false }, .6, .23, 600), 600);
});

// ---------------- trendPanView ----------------
test('manual pan shifts the window and clamps at both edges', () => {
  assert.deepEqual(trendPanView({ start: 100, end: 199, follow: false }, 30, 600), { start: 130, end: 229, follow: false });
  assert.deepEqual(trendPanView({ start: 100, end: 199, follow: false }, -500, 600), { start: 0, end: 99, follow: false });
});

test('long-history regressions: default follow zooms out to everything; a huge left pan clamps at the oldest sample', () => {
  assert.deepEqual(trendZoomView(null, 3, .5, 1500), { start: 0, end: 1499, follow: true }, '3x zoom-out from the default 600-wide follow view reaches all 1500 samples');
  assert.deepEqual(trendPanView(null, -1500, 1500), { start: 0, end: 599, follow: false }, 'the overshoot clamps at the oldest sample and keeps the default span');
});

test('panning into the right edge resumes following with the current width', () => {
  const resumed = trendPanView({ start: 100, end: 199, follow: false }, 401, 600);
  assert.deepEqual(resumed, { start: 500, end: 599, follow: true });
  const grown = trendEffectiveView(resumed, 610);
  assert.deepEqual(grown, { start: 510, end: 609, follow: true }, 'the resumed follow slides with new samples');
});

test('panning a following view switches to a manual window', () => {
  assert.deepEqual(trendPanView({ start: 590, end: 599, follow: true }, -10, 600), { start: 580, end: 589, follow: false });
});

test('a zero or invalid pan leaves the view unchanged', () => {
  assert.deepEqual(trendPanView({ start: 10, end: 49, follow: false }, 0, 600), { start: 10, end: 49, follow: false });
  assert.deepEqual(trendPanView({ start: 10, end: 49, follow: false }, NaN, 600), { start: 10, end: 49, follow: false });
  assert.deepEqual(trendPanView(null, 0, 600), trendEffectiveView(null, 600));
});

// ---------------- factor helpers ----------------
test('wheel factor: one notch zooms by e^0.2, mode-normalized, clamped per step', () => {
  assert.ok(Math.abs(trendWheelFactor(100, 0) - Math.exp(.2)) < 1e-9);
  assert.ok(trendWheelFactor(-100, 0) < 1, 'scrolling up zooms in');
  assert.ok(Math.abs(trendWheelFactor(6, 1) - Math.exp(6 * 16 * .002)) < 1e-9, 'line mode scales by 16');
  assert.ok(Math.abs(trendWheelFactor(2, 2) - Math.exp(.4)) < 1e-9, 'page mode scales by 100');
  assert.equal(trendWheelFactor(0, 0), 1);
  assert.equal(trendWheelFactor(NaN, 0), 1);
  assert.equal(trendWheelFactor(1e5, 0), 2);
  assert.equal(trendWheelFactor(-1e5, 0), .5);
});

test('pinch ratio is unbounded; the wheel factor keeps its per-event clamp', () => {
  assert.ok(Math.abs(trendPinchFactor(100, 150) - 2 / 3) < 1e-9, 'spread (distance grows) => factor < 1');
  assert.ok(trendPinchFactor(150, 100) > 1, 'pinch closed => zoom out');
  assert.ok(trendPinchFactor(100, 400) < .3, 'one continuous pinch is not capped at 2x');
  assert.equal(trendPinchFactor(0, 100), 1);
  assert.equal(trendPinchFactor(100, 0), 1);
  assert.equal(trendPinchFactor(-5, 100), 1);
  assert.equal(trendPinchFactor(NaN, 100), 1);
  assert.equal(trendWheelFactor(1e5, 0), 2, 'wheel events stay clamped to 2');
  assert.equal(trendWheelFactor(-1e5, 0), .5, 'wheel events stay clamped to .5');
});

// ---------------- hover ----------------
test('hover resolves the nearest visible sample in O(1) and clamps the fraction', () => {
  assert.equal(trendHoverIndex(0, 600), 0);
  assert.equal(trendHoverIndex(1, 600), 599);
  assert.equal(trendHoverIndex(.5, 600), 300);
  assert.equal(trendHoverIndex(-.5, 600), 0, 'pointer left of the plot clamps to the first sample');
  assert.equal(trendHoverIndex(1.5, 600), 599, 'pointer right of the plot clamps to the last sample');
  assert.equal(trendHoverIndex(.37, 1), 0, 'a single-sample window always resolves sample 0');
  assert.equal(trendHoverIndex(.5, 0), null, 'an empty window has no hover target');
  assert.equal(trendHoverIndex(NaN, 600), 300, 'a non-finite fraction falls back to the middle');
});

test('hover stores the pointer fraction so zoom re-anchors instead of going stale', () => {
  assert.match(chart, /const \[hoverFraction,setHoverFraction\]=React\.useState\(null\)/);
  assert.match(chart, /const hover=hoverFraction===null\?null:trendHoverIndex\(hoverFraction,samples\.length\)/, 'the nearest sample is re-derived from the current window on every render');
  assert.match(chart, /const xf=hoverFraction/, 'the tooltip anchor tracks the pointer');
});

test('pointer down clears the hover so a pre-drag tooltip cannot linger', () => {
  assert.match(chart, /const onChartPointerDown=event=>\{gestures\.onPointerDown\(event\);clearHover\(\)\}/);
  assert.match(chart, /tabIndex:0,onPointerDown:onChartPointerDown/);
});

// ---------------- randomized invariants ----------------
test('random zoom/pan sequences always keep an integer, bounded, floored window', () => {
  // mulberry32: deterministic, no Math.random flake.
  let seed = 0x1234567;
  const random = () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  let view = null;
  for (let step = 0; step < 600; step++) {
    const total = 1 + Math.floor(random() * 600);
    const roll = random();
    if (roll < .4) view = trendZoomView(view, .5 + random() * 1.5, random(), total);
    else if (roll < .8) view = trendPanView(view, (random() - .5) * 2 * total, total);
    else view = random() < .05 ? null : trendClampView({ start: random() * total - 5, end: random() * total + 5, follow: false }, total);
    const effective = trendEffectiveView(view, total);
    inBounds(effective, total);
    if (view) inBounds(trendClampView({ ...view, follow: false }, total), total);
  }
});

test('a follow window created on a tiny history widens back to the zoom floor as history grows', () => {
  const tiny = trendEffectiveView(null, 5);
  assert.deepEqual(tiny, { start: 0, end: 4, follow: true });
  const grown = trendEffectiveView(tiny, 67);
  assert.equal(grown.follow, true);
  assert.equal(grown.end, 66);
  assert.ok(spanOf(grown) >= Math.min(TREND_MIN_SAMPLES, 66), `follow span ${spanOf(grown)} must respect the floor`);
});

// ---------------- hook behaviour (React shim, no DOM) ----------------
// Runs the real useTrendGestures source against a minimal React shim and fake
// SVG elements, so gesture semantics are tested behaviourally.
function gestureHarness({total = 600, view = null} = {}) {
  const state = {svgNode: null, view};
  const bag = {total, viewCalls: [], renderCount: 0};
  Object.defineProperty(bag, 'view', {get: () => state.view});
  let pending = [], cleanups = [], refCache = [], refIndex = 0, effectSlots = [];
  const React = {
    useRef: init => {const i = refIndex++;if (!refCache[i])refCache[i] = {current: init};return refCache[i];},
    useState: init => {const setter = value => {state.svgNode = typeof value === 'function' ? value(state.svgNode) : value;render();};return [state.svgNode ?? init, setter];},
    // Dep-diffing matters: without it every setView render would run the
    // effect cleanup and wipe the tracked pointers, unlike real React.
    useEffect: (fn, deps) => {pending.push({fn, deps});},
    useCallback: fn => fn,
  };
  function render() {
    bag.renderCount++;refIndex = 0;pending = [];
    bag.handlers = new Function('React', 'total', 'view', 'setView', `${math}\n${gestures}\n;return useTrendGestures(total,view,setView);`)(React, bag.total, state.view, bag.setView);
    const effects = pending;pending = [];
    effects.forEach((entry, i) => {
      const slot = effectSlots[i] || (effectSlots[i] = {deps: undefined, cleanup: null});
      const changed = slot.deps === undefined || !entry.deps || slot.deps.length !== entry.deps.length || entry.deps.some((dep, j) => !Object.is(dep, slot.deps[j]));
      if (changed) {if (slot.cleanup)slot.cleanup();slot.cleanup = entry.fn() || null;slot.deps = entry.deps;}
    });
  }
  bag.setView = update => {const next = typeof update === 'function' ? update(state.view) : update;state.view = next;bag.viewCalls.push(next);render();};
  bag.render = render;
  bag.attach = node => {state.svgNode = node;render();};
  render();
  return bag;
}
function fakeSvg(width = 600, ownerDocument = {activeElement: null}) {
  const el = {ownerDocument, attributes: new Map(), listeners: new Map(), captured: new Set(), rect: {left: 0, top: 0, width, height: 190}};
  el.matches = selector => selector === '.dcm .dcm-chart';
  el.setAttribute = (name, value) => el.attributes.set(name, value);
  el.removeAttribute = name => el.attributes.delete(name);
  el.addEventListener = (type, fn, opts) => {el.listeners.set(type, {fn, opts});};
  el.removeEventListener = type => {el.listeners.delete(type);};
  el.getBoundingClientRect = () => ({...el.rect});
  el.setPointerCapture = id => el.captured.add(id);
  el.hasPointerCapture = id => el.captured.has(id);
  el.releasePointerCapture = id => el.captured.delete(id);
  el.wheelOptions = () => el.listeners.get('wheel')?.opts;
  el.dispatchWheel = (deltaY, clientX = 300, deltaMode = 0) => {
    const listener = el.listeners.get('wheel');if (!listener)return null;
    const event = {deltaY, deltaMode, clientX, defaultPrevented: false, preventDefault() {event.defaultPrevented = true;}};
    listener.fn(event);return event;
  };
  return el;
}
const pointerEvent = (el, props) => ({pointerId: 1, pointerType: 'mouse', button: 0, currentTarget: el, ...props});

test('drag integrates sub-sample moves: 300 one-pixel moves shift a 5-sample window by 2 samples', () => {
  const bag = gestureHarness({total: 600, view: {start: 100, end: 105, follow: false}});
  const el = fakeSvg();bag.attach(el);
  bag.handlers.onPointerDown(pointerEvent(el, {pointerId: 7, clientX: 300, clientY: 50}));
  for (let i = 1; i <= 300; i++) bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 7, clientX: 300 + i, clientY: 50}));
  // Per-event rounding would drop every 1px move (5/600 < .5) forever; the
  // cumulative displacement rounds once: Math.round(-300*5/600) = -2.
  assert.deepEqual(bag.view, {start: 98, end: 103, follow: false});
  bag.handlers.onPointerUp(pointerEvent(el, {pointerId: 7, clientX: 600, clientY: 50}));
});

test('one continuous pinch zooms past the single-event clamp and reverses exactly', () => {
  const bag = gestureHarness({total: 600, view: null});
  const el = fakeSvg();bag.attach(el);
  bag.handlers.onPointerDown(pointerEvent(el, {pointerId: 1, clientX: 100, clientY: 100}));
  bag.handlers.onPointerDown(pointerEvent(el, {pointerId: 2, clientX: 200, clientY: 100}));
  for (const x of [230, 299, 389, 506, 658, 855]) bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 2, clientX: x, clientY: 100}));
  const span = bag.view.end - bag.view.start;
  assert.equal(bag.view.follow, false, 'pinch zoom-in away from the right edge detaches into a manual window');
  assert.ok(span < 300, `span ${span} must pass the .5 single-event floor of 300`);
  assert.ok(span >= TREND_MIN_SAMPLES, `span ${span} respects the zoom floor`);
  // The ratio is measured against the frozen pinch-start view, so reversing
  // replays the same anchored windows exactly...
  bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 2, clientX: 230, clientY: 100}));
  assert.deepEqual(bag.view, {start: 38, end: 499, follow: false}, 'ratio 100/130 over the frozen follow baseline: span 599 -> 461');
  // ...and reaching the original spread re-reaches the whole history, which
  // restores the following state.
  bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 2, clientX: 200, clientY: 100}));
  assert.deepEqual(bag.view, {start: 0, end: 599, follow: true}, 'ratio 1 re-reaches the whole history and follows again');
  bag.handlers.onPointerUp(pointerEvent(el, {pointerId: 2, clientX: 200, clientY: 100}));
});

test('the wheel listener reconnects when the plot element swaps without total changing', () => {
  const bag = gestureHarness({total: 600, view: null});
  const first = fakeSvg(), second = fakeSvg();
  bag.attach(first);
  assert.ok(first.wheelOptions()?.passive === false, 'wheel is registered non-passive');
  bag.attach(null);
  assert.equal(first.wheelOptions(), undefined, 'unmount unbinds the wheel listener');
  bag.attach(second);
  assert.ok(second.wheelOptions()?.passive === false, 'rebinds on the new element with the same total');
  const event = second.dispatchWheel(-100, 300);
  assert.ok(event.defaultPrevented);
  assert.equal(bag.view.end - bag.view.start, 490, 'zoom applied on the reconnected element');
});

test('wheel zoom on either chart suspends the keyboard ring without moving focus', () => {
  const bag = gestureHarness();
  const doc = {activeElement: null};
  const otherPlot = fakeSvg(600, doc), plot = fakeSvg(600, doc);
  bag.attach(plot);
  doc.activeElement = otherPlot;
  plot.dispatchWheel(-100);
  assert.ok(otherPlot.attributes.has('data-dcm-pointer-mode'), 'the Tab-focused chart shares the zoom');
  assert.equal(doc.activeElement, otherPlot);
  assert.equal(plot.attributes.has('data-dcm-pointer-mode'), false, 'no stale flag on the unfocused chart');
  bag.handlers.onBlur({currentTarget: otherPlot});
  doc.activeElement = plot;
  plot.dispatchWheel(-100);
  assert.ok(plot.attributes.has('data-dcm-pointer-mode'));
  bag.handlers.onKeyDown({key: 'ArrowRight', currentTarget: plot, preventDefault() {}});
  assert.equal(plot.attributes.has('data-dcm-pointer-mode'), false, 'keyboard navigation restores focus feedback');
});

test('pointer pan and pinch suppress the ring, without poisoning the next Tab focus', () => {
  const bag = gestureHarness();
  const plot = fakeSvg();bag.attach(plot);
  plot.ownerDocument.activeElement = plot;
  const first = pointerEvent(plot, {pointerType: 'touch', pointerId: 1, clientX: 100, clientY: 100});
  const second = pointerEvent(plot, {pointerType: 'touch', pointerId: 2, clientX: 200, clientY: 100});
  bag.handlers.onPointerDown(first);
  bag.handlers.onPointerDown(second);
  assert.ok(plot.attributes.has('data-dcm-pointer-mode'));
  bag.handlers.onPointerUp(second);
  bag.handlers.onPointerUp(first);
  assert.ok(plot.attributes.has('data-dcm-pointer-mode'), 'no sudden ring when the pointer is released');
  bag.handlers.onBlur({currentTarget: plot});
  assert.equal(plot.attributes.has('data-dcm-pointer-mode'), false, 'the next Tab visit starts clean');
  plot.ownerDocument.activeElement = null;
  bag.handlers.onPointerDown(first);
  bag.handlers.onPointerCancel(first);
  assert.equal(plot.attributes.has('data-dcm-pointer-mode'), false, 'a gesture that never focuses the chart cleans up too');
});

test('unmount clears tracked pointers, pinch baseline and pan origin', () => {
  const bag = gestureHarness({total: 600, view: null});
  const el = fakeSvg();bag.attach(el);
  bag.handlers.onPointerDown(pointerEvent(el, {pointerId: 1, clientX: 100, clientY: 10}));
  bag.handlers.onPointerDown(pointerEvent(el, {pointerId: 2, clientX: 200, clientY: 10}));
  const calls = bag.viewCalls.length;
  bag.attach(null);
  bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 1, clientX: 500, clientY: 10}));
  bag.handlers.onPointerMove(pointerEvent(el, {pointerId: 2, clientX: 100, clientY: 10}));
  assert.equal(bag.viewCalls.length, calls, 'no view writes after the plot unmounts');
});

// ---------------- wiring ----------------
const monitor = source.slice(source.indexOf('function Monitor('), source.indexOf('function View('));
const chart = source.slice(source.indexOf('function Chart('), source.indexOf('class Boundary'));
const gestures = source.slice(source.indexOf('function useTrendGestures('), source.indexOf('function Chart('));
const cssStart = source.indexOf('const css = `');
const css = source.slice(cssStart, source.indexOf('`;', cssStart));
const zhLocale = source.slice(source.indexOf('const zh = {'), source.indexOf('const en = {'));
const enLocale = source.slice(source.indexOf('const en = {'), source.indexOf('const css = `'));

test('both charts share one viewport and each gets its own gesture instance', () => {
  assert.match(monitor, /\[view,setView\]=React\.useState\(null\)/);
  assert.match(monitor, /const trendGestures=useTrendGestures\(total,view,setView\);/);
  assert.match(monitor, /const cacheGestures=useTrendGestures\(total,view,setView\);/);
  assert.match(monitor, /gestures:trendGestures/);
  assert.match(monitor, /gestures:cacheGestures/);
  assert.match(monitor, /const viewport=trendEffectiveView\(view,total\)/);
  assert.match(monitor, /state\.samples\.slice\(Math\.max\(0,viewport\.start\),Math\.min\(total-1,viewport\.end\)\+1\)/);
});

test('the wheel handler is a real non-passive listener bound via a callback ref', () => {
  assert.match(gestures, /const \[svgNode,setSvgNode\]=React\.useState\(null\)/);
  assert.match(gestures, /const attachSvg=React\.useCallback\(node=>setSvgNode\(node\),\[\]\)/);
  assert.match(gestures, /\},\[svgNode,total,setView\]\)/, 'the wheel effect re-runs when the plot element swaps, not only when total changes');
  assert.match(gestures, /svgNode\.addEventListener\('wheel',onWheel,\{passive:false\}\)/);
  const wheelBody = gestures.slice(gestures.indexOf('const onWheel=event=>'), gestures.indexOf('svgNode.addEventListener'));
  assert.match(wheelBody, /event\.preventDefault\(\)/);
  assert.match(gestures, /svgNode\.removeEventListener\('wheel',onWheel\)/);
  assert.match(gestures, /pointers\.current\.clear\(\);pinch\.current=null;panOrigin\.current=null/, 'unmount drops tracked pointers, the pinch baseline and the pan origin');
  assert.match(chart, /ref:gestures\.attachSvg/);
});

test('pointer gestures capture, clean up and handle cancellation', () => {
  assert.match(gestures, /svg\.setPointerCapture\(event\.pointerId\)/);
  assert.match(gestures, /svg\.hasPointerCapture\(event\.pointerId\)\)svg\.releasePointerCapture\(event\.pointerId\)/);
  assert.match(gestures, /onPointerUp:onPointerEnd,onPointerCancel:onPointerEnd,onLostPointerCapture:onPointerEnd/, 'cancel, release and lost capture share one idempotent cleanup');
  assert.match(chart, /onLostPointerCapture:onChartPointerLost/, 'the chart composes lost capture with hover cleanup');
  assert.match(gestures, /if\(event\.pointerType==='mouse'&&event\.button!==0\)return/, 'only the primary mouse button pans');
  assert.match(gestures, /pointers\.current\.delete\(event\.pointerId\)/);
});

test('panning integrates cumulative displacement against a frozen origin snapshot', () => {
  assert.match(gestures, /panOrigin\.current=\{x:event\.clientX,view:viewRef\.current\}/, 'origin frozen at pointer down');
  assert.match(gestures, /const origin=panOrigin\.current,rect=svg\.getBoundingClientRect\(\)/, 'origin snapshotted outside the state updater');
  assert.match(gestures, /const delta=-\(\(current\.x-origin\.x\)\*span\)\/rect\.width/, 'displacement since pointer down, not per-event deltas');
  assert.match(gestures, /setView\(\(\)=>trendPanView\(origin\.view,delta,total\)\)/, 'the updater reads only frozen values, never live refs');
  assert.match(gestures, /panOrigin\.current=\{x:rest\.x,view:viewRef\.current\}/, 'surviving pointer is re-baselined after a pinch ends');
});

test('two-finger pinch scales the frozen pinch-start view by an unbounded ratio', () => {
  assert.match(gestures, /pinch\.current=\{distance:Math\.hypot\(a\.x-b\.x,a\.y-b\.y\)\|\|1,view:viewRef\.current\}/, 'the view is frozen when the second finger lands');
  assert.match(gestures, /setView\(\(\)=>trendZoomView\(baseline\.view,trendPinchFactor\(baseline\.distance,distance\),fraction,total\)\)/, 'the updater reads only the frozen baseline');
  assert.doesNotMatch(gestures, /baseline\.distance=distance/, 'no rolling baseline: direction reversals must not stick on rounded increments');
  assert.match(gestures, /if\(pointers\.current\.size<2\)pinch\.current=null/, 'lifting one finger ends the pinch');
});

test('the chart plot is keyboard-operable and touch-aware', () => {
  assert.match(chart, /tabIndex:0,onPointerDown:onChartPointerDown/);
  const keys = gestures.slice(gestures.indexOf('const onKeyDown=event=>'));
  for (const key of ["'ArrowLeft'", "'ArrowRight'", "'+'", "'-'"]) assert.match(keys, new RegExp(`case ${key.replace(/[+]/g, '\\+')}`));
  assert.match(gestures, /event\.preventDefault\(\);panByKey/, 'arrow keys pan instead of scrolling the page');
  assert.match(css, /\.dcm \.dcm-chart\{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none\}/);
  assert.match(css, /\.dcm \.dcm-chart:active\{cursor:grabbing\}/);
  assert.match(css, /\.dcm \.dcm-chart:focus\{outline:none;box-shadow:none\}/, 'suppress the native SVG ring');
  assert.match(css, /\.dcm \.dcm-chart-layout:has\(\.dcm-chart:focus-visible:not\(\[data-dcm-pointer-mode\]\)\)\{outline:2px solid var\(--dsw-alias-state-business-primary\);outline-offset:3px\}/, 'only keyboard focus gets a ring around the chart and its axes');
  assert.doesNotMatch(css, /\.dcm-chart-plot:has\([^\n]*::before/, 'the previous corner marker is gone');
  assert.match(chart, /onBlur:gestures\.onBlur/);
});

test('the removed dropdown and manual-window tag are replaced by a reset control and a window-count tag', () => {
  assert.match(monitor, /disabled:view===null,onClick:\(\)=>setView\(null\)/);
  assert.match(monitor, /h\('span',\{className:'dcm-tag'\},`\$\{t\('windowCount'\)\}\$\{samples\.length\} \/ \$\{total\} \$\{t\('samplesUnit'\)\}`\)/, 'the bar shows 当前窗口：600 / 1800 条样本 for the shared viewport');
  assert.match(monitor, /t\('viewportHint'\)/);
  assert.doesNotMatch(source, /manualWindow|手动区间/);
  assert.doesNotMatch(source, /h\('select',\{value:range/);
  assert.doesNotMatch(source, /setRange|recent60|recent180|recent600/);
});

test('trend locale keys exist in both languages and keep the data notes', () => {
  for (const locale of [zhLocale, enLocale]) {
    for (const key of ['viewportHint', 'resetView', 'windowCount', 'samplesUnit']) assert.match(locale, new RegExp(`\\b${key}:`), `${key} missing`);
    for (const key of ['trend', 'cacheTrend', 'sampleNote', 'ratioNote', 'noSamples', 'noCacheData', 'trendData']) assert.match(locale, new RegExp(`\\b${key}:`), `${key} must survive`);
    assert.doesNotMatch(locale, /[{,]range:'/);
    assert.doesNotMatch(locale, /manualWindow/);
  }
});

test('the gesture hint matches the product copy exactly and states the 600 default', () => {
  const zhHint = zhLocale.match(/viewportHint:\s*'([^']*)'/)[1];
  assert.equal(zhHint, '滚轮或双指捏合缩放（以指针位置为中心），按住拖动平移；拖到最右侧恢复跟随最新样本。键盘：方向键平移，＋/− 缩放。默认显示近 600 条样本。');
  const enHint = enLocale.match(/viewportHint:\s*'([^']*)'/)[1];
  assert.ok(enHint.endsWith('The newest 600 samples are shown by default.'), 'the English hint states the same 600-sample default');
});

test('the partial note bounds only summary records, never usage samples', () => {
  assert.match(zhLocale, /partial:\s*'[^']*400[^']*usage 样本完整保留/);
  assert.match(enLocale, /partial:\s*'[^']*400[^']*Usage samples are kept in full/);
  for (const locale of [zhLocale, enLocale]) assert.doesNotMatch(locale, /partial:\s*'[^']*600/, '600 is no longer a sample storage cap');
  assert.match(monitor, /state\.droppedBlocks>0\?h\('p',\{className:'dcm-note'\},t\('partial'\)\):null/);
  assert.doesNotMatch(monitor, /droppedSamples/, 'projection v3 removed droppedSamples; the note keys off blocks only');
});
