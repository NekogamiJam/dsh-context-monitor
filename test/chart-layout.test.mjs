import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const chart = source.slice(source.indexOf('function Chart('), source.indexOf('class Boundary'));
const css = source.slice(source.indexOf('const css = `'), source.indexOf('const fmt ='));

test('history defaults to following the latest 600 samples without a range dropdown', () => {
  assert.match(source, /TREND_DEFAULT_SAMPLES=600/);
  assert.match(source, /\[view,setView\]=React\.useState\(null\)/);
  assert.doesNotMatch(source, /h\('select',\{value:range/);
  assert.doesNotMatch(source, /recent60|recent180|recent600/);
});

test('both charts share HTML y-axis labels instead of clipped SVG text', () => {
  assert.match(chart, /h\('div',\{className:'dcm-yaxis'/);
  assert.doesNotMatch(chart, /h\('text'/);
  assert.match(chart, /preserveAspectRatio:'none'/);
  assert.match(css, /grid-template-columns:max-content minmax\(0,1fr\)/);
  assert.match(css, /\.dcm-yaxis\{[^}]*white-space:nowrap/);
});

test('mobile font enlargement cannot outgrow a fixed SVG gutter', () => {
  assert.doesNotMatch(css, /\.dcm-chart text/);
  assert.doesNotMatch(chart, /L=55/);
  assert.match(css, /\.dcm-yaxis\{[^}]*height:190px/);
  assert.match(css, /\.dcm-chart\{[^}]*height:190px/);
  assert.match(css, /vector-effect:non-scaling-stroke/);
});

test('capacity and dates use wrapping HTML outside the SVG plot', () => {
  assert.match(chart, /className:'dcm-chart-cap dcm-muted'/);
  assert.match(chart, /className:'dcm-chart-times'/);
  assert.match(chart, /h\('time'/);
  assert.match(css, /\.dcm-chart-times time\{[^}]*overflow-wrap:anywhere/);
});

test('monitor cards share one bounded grid column and wide tables stay inside it', () => {
  assert.match(css, /\.dcm \.dcm-inner\{inline-size:100%;min-inline-size:0;display:grid;grid-template-columns:minmax\(0,1fr\)\}/);
  assert.match(css, /\.dcm-inner>\*\{min-inline-size:0\}/);
  assert.match(css, /\.dcm-inner>\.dcm-card\{inline-size:100%;max-inline-size:100%;justify-self:stretch\}/);
  // The compass still has one horizontally scrollable table (the usage samples);
  // the compaction block list is cards, so it never needs a scroller.
  assert.match(css, /\.dcm-tablewrap\{max-width:100%;overflow:auto\}/);
  assert.match(css, /\.dcm \.dcm-blocklist\{display:grid;grid-template-columns:repeat\(auto-fill,minmax\(min\(100%,18rem\),1fr\)\)/);
});

test('hover tooltip is mouse-only, pointer-transparent, and composes with the gesture handlers', () => {
  assert.match(chart, /event\.pointerType!=='mouse'\|\|event\.buttons!==0\)return/, 'hover never fires during a drag, pinch or for touch pointers');
  assert.match(chart, /onPointerMove:onChartPointerMove/);
  assert.match(chart, /gestures\.onPointerMove\(event\);onHoverMove\(event\)/, 'the pan handler runs before hover so gestures own the pointer');
  assert.match(chart, /onPointerUp:gestures\.onPointerUp/);
  assert.match(chart, /gestures\.onPointerCancel\(event\);clearHover\(\)/);
  assert.match(chart, /gestures\.onLostPointerCapture\(event\);clearHover\(\)/);
  assert.match(chart, /onPointerLeave:clearHover/);
});

test('the tooltip cannot intercept the pointer and stays inside the plot', () => {
  assert.match(css, /\.dcm \.dcm-chart-plot\{position:relative/);
  assert.match(css, /\.dcm \.dcm-tip\{[^}]*pointer-events:none/);
  assert.match(css, /\.dcm \.dcm-tip\{[^}]*max-inline-size:50%/);
  assert.match(chart, /h\('div',\{className:'dcm-chart-plot'\}/, 'the wrapper is the tip coordinate space');
  assert.match(chart, /xf<=\.5\?\{left:/, 'the left half anchors the tip at its left edge');
  assert.match(chart, /:\{right:`\$\{\(\(1-xf\)\*100\)\.toFixed\(2\)\}%`\}/, 'the right half anchors the tip at its right edge so it stays bounded');
});

test('plot geometry is memoized; hover never spreads samples into Math.max', () => {
  assert.match(chart, /const geometry=React\.useMemo/);
  assert.match(chart, /\},\[samples,blocks,capacity,ratio,t\]\)/, 'geometry rebuilds only on a real window, block, capacity or mode change');
  assert.doesNotMatch(chart, /Math\.max\([^\n)]*\.\.\./, 'no argument-list spread over the samples');
  assert.doesNotMatch(chart, /\.\.\.samples\.map/);
  assert.match(chart, /for\(const s of samples\)if\(valid\(s\.input\)&&s\.input>peak\)peak=s\.input/);
  assert.match(chart, /const max=ratio\?1:peak\*1\.04/, 'the ratio axis stays exactly 100%');
});

test('the tooltip shows exact token amounts and the shared time formatter', () => {
  assert.match(chart, /row\(t\('input'\),exact\(hovered\.input\)\)/);
  assert.match(chart, /row\(t\('cache'\),exact\(hovered\.read\)\)/);
  assert.match(chart, /row\(t\('time'\),time\(hovered\.time\)\)/);
  assert.match(source, /const exact = n => typeof n === 'number' && Number\.isFinite\(n\) && n >= 0 \? n\.toLocaleString\('sv-SE'\) : '—'/, 'exact grouped digits, em dash when a field is absent');
});

test('the ratio chart stays interactive when the window has no cache-hit data', () => {
  assert.match(chart, /const noHit=ratio&&samples\.every\(s=>s\.hit===null\)/);
  assert.doesNotMatch(chart, /samples\.every\(s=>s\.hit===null\)\)return null/, 'an all-unreported window no longer unmounts the svg mid-gesture');
  assert.match(chart, /if\(!noHit\)children\.push\(h\('path',\{key:'input'/, 'only the ratio data path is skipped; grid, marks, gestures and hover stay');
  assert.match(chart, /geometry\.noHit\?h\('p',\{className:'dcm-chart-nodata dcm-muted'\},t\('noCacheData'\)\):null/);
  assert.match(css, /\.dcm \.dcm-chart-nodata\{[^}]*pointer-events:none/, 'the note never intercepts pan or pinch');
});
