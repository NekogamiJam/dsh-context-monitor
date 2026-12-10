import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');

// The summary dialog must expose exactly ONE vertical scroll surface. The
// v0.3.1 card scrolled as a whole while the <pre> body had its own
// `max-block-size` + `overflow:auto`; readers scrolled the inner one, hit its
// cap, and could not reach the tail of the summary.
function ruleFor(selector) {
  const start = source.indexOf(selector + '{');
  assert.ok(start > 0, `rule for ${selector} is present`);
  const open = start + selector.length;
  const close = source.indexOf('}', open);
  assert.ok(close > open, `rule for ${selector} is closed`);
  return source.slice(open + 1, close);
}

test('the summary card is a flex column that hides its own overflow', () => {
  const rule = ruleFor('.dcm .dcm-dialog-card.dcm-summary-card');
  assert.match(rule, /display:flex/, 'card lays out as a column');
  assert.match(rule, /flex-direction:column/);
  assert.match(rule, /overflow:hidden/, 'card itself never scrolls');
  assert.doesNotMatch(rule, /overflow:auto/, 'card must not be a scroller');
});

test('only the summary body scrolls, with an uncapped block size', () => {
  const rule = ruleFor('.dcm .dcm-summary-card>.dcm-summary-body');
  assert.match(rule, /min-block-size:0/, 'flex child may shrink below content');
  assert.match(rule, /max-block-size:none/, 'the 50vh cap is removed');
  assert.match(rule, /flex:1 1 auto/, 'body takes the remaining height');
});

test('the shared body rule no longer caps its own height', () => {
  // A remaining `max-block-size` on the shared rule would re-introduce the
  // inner scroller for the summary dialog.
  const rule = ruleFor('.dcm .dcm-summary-body');
  assert.doesNotMatch(rule, /max-block-size:50vh/, 'stale cap is gone');
  assert.match(rule, /overflow:auto/, 'body still scrolls inside the card');
});
