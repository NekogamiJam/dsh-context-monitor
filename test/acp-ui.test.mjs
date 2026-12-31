import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../client.js',import.meta.url),'utf8');
const indexSource=readFileSync(new URL('../index.js',import.meta.url),'utf8');
const modelSource=readFileSync(new URL('../model.js',import.meta.url),'utf8');

test('native ACP settings page uses shared volatile form and CAS mutation',()=>{
  assert.match(source,/configForms\.get\(['"]context-monitor-acp['"]\)/);
  assert.ok(source.includes('form.mutate(ops,draftRevision)'));
  assert.ok(source.includes("path:['showAcpCommandShortcuts'],value:shortcutValue"));
  assert.match(source,/acpRebase/);
  assert.match(source,/setDraftRevision\(snapshot\.revision\)/);
  for(const field of ['enabled','nudgeMinContextLimitPct','nudgeMaxContextLimitPct','nudgeEmergencyThresholdPct','autoNudge','autoTools','autoCommand','autoModelContextLimit','modelContextLimit','maxOverflowRetries','coreOverrides','prompts'])assert.match(source,new RegExp(field));
});

test('all five ACP presets preserve exact requested thresholds',()=>{
  for(const [name,values] of Object.entries({preserve:['0.55','0.78','0.93'],relaxed:['0.50','0.75','0.90'],balanced:['0.45','0.70','0.85'],efficient:['0.40','0.60','0.78'],aggressive:['0.30','0.50','0.70']})){
    const row=source.slice(source.indexOf(name+':'),source.indexOf('\n',source.indexOf(name+':')));
    for(const value of values)assert.ok(row.includes(value),`${name} must include ${value}`);
  }
});

test('ACP status cards retain exactly two equal columns and wrap long content',()=>{
  assert.match(source,/\.dcm-status-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(source,/\.dcm-status-grid>div\{overflow-wrap:anywhere/);
});

test('ACP status is read-only and unavailable status cannot claim Apply success',()=>{
  assert.match(source,/contextMonitorAcp\/status/);
  assert.match(source,/acpStatusUnavailable/);
  assert.match(source,/effectiveEnabled/);
  assert.match(source,/phase==='blocked'/);
  assert.match(source,/acpSaveFailed/);
});

test('an accepted Apply revision can settle beyond the immediate status polls',()=>{
  assert.match(source,/setPendingRevision\(latest\.revision\)/);
  assert.match(source,/commands\/change',refresh/);
  assert.match(source,/snapshot\.revision!==pendingRevision[^\n]+acpSuperseded/);
  assert.match(source,/status\?\.configApplied===true[^\n]+acpApplied/);
  assert.match(source,/read===statusEpoch\.current/);
  assert.match(source,/disabled:saving\|\|snapshot\.status/);
});

test('monitor uses the actual session backend independently of profile settings',()=>{
  const monitor=source.slice(source.indexOf('function Monitor('),source.indexOf('function View('));
  assert.match(monitor,/readSessionAcpStatus\(props\.sessionId\)/);
  assert.match(monitor,/id===backendRequest\.current/);
  assert.match(monitor,/\('api-session\/added',summary=>updateSession\(summary\.sessionId\)\)/);
  assert.doesNotMatch(monitor,/readAcpStatus|effectiveEnabled|thirdParty/);
});
test('context tab resets the shared conversation scrollport once per mount',()=>{
  const monitor=source.slice(source.indexOf('function Monitor('),source.indexOf('function View('));
  assert.match(monitor,/useLayoutEffect\(\(\)=>\{/);
  assert.match(monitor,/data-conversation-scroll/,'must target the shared host scrollport');
  assert.match(monitor,/scroller\.scrollTop=0/);
  assert.match(monitor,/overflowY/,'nearest-scrollable fallback for hosts without the marker');
  assert.equal([...monitor.matchAll(/ref:rootRef/g)].length,2,'both the main and no-projection roots carry the ref');
});
test('context view disables the conversation width-drag handles while mounted',()=>{
  const cssStart=source.indexOf('const css = `');
  const css=source.slice(cssStart,source.indexOf('`;',cssStart));
  assert.match(css,/\[data-conversation-content\]:has\(\.dcm\) \[data-width-handle\]\{display:none!important;pointer-events:none!important\}/);
});
test('distilled sources open in a dialog ordered retained-first, then by block number',()=>{
  assert.match(source,/const absorbedBy=block=>\{/);
  assert.match(source,/const rank=x=>x\.status==='resident'\?0:1;/);
  assert.match(source,/return rank\(a\)-rank\(b\)\|\|refOrder\(b\)-refOrder\(a\)/);
  assert.match(source,/aria-haspopup':'dialog'/);
  // The dialog lists each absorbed block on its own row; repeating source chips
  // on the anchor row duplicated the same information.
  assert.doesNotMatch(source,/block\.parents\.length\?h\('span',\{className:'dcm-parents'\}/);
  assert.match(source,/'aria-modal':'true'/);
  assert.match(source,/setDialogBlock\(b\.id\)/);
  assert.match(source,/event\.key==='Escape'/);
  assert.doesNotMatch(source,/b\.parents\.map\(id => h\('p',\{key:id\}/);
});

test('every block is listed, retained first, then replaced, each by block number',()=>{
  assert.match(source,/const statusRank=b=>b\.status==='resident'\?0:1;/);
  assert.match(source,/const visible=filtered\.slice\(\)\.sort\(\(a,b\)=>statusRank\(a\)-statusRank\(b\)\|\|refOrder\(b\)-refOrder\(a\)\|\|b\.seq-a\.seq\)/);
  assert.doesNotMatch(source,/showFolded/,'no replaced-records filter any more');
});

test('source chips are only in the dialog, so cards keep one height',()=>{
  const card=source.slice(source.indexOf('const blockRows = visible'),source.indexOf('const dialogAnchor='));
  assert.doesNotMatch(card,/dcm-parents/,'cards must not repeat the source chips');
  assert.doesNotMatch(card,/PARENT_CHIP_LIMIT/);
  assert.match(card,/h\('button',\{type:'button',className:'dcm-lineage'/);
  // Every block that absorbed sources keeps its own drill-down, including a
  // replaced T2 listed inside a T3 dialog.
  assert.match(source,/const hasSources=b=>absorbedBy\(b\)\.length>0;/);
  assert.match(card,/hasSources\(b\)[\s\S]*?:null/);
  assert.match(source,/hasSources\(block\)&&block\.id!==dialogAnchor\.id\?h\('button'/);
  assert.match(source,/dcm-dialog-rows/);
});

test('the lineage dialog is narrow and gives every row the same two lines',()=>{
  const cssStart=source.indexOf('const css = `');
  const css=source.slice(cssStart,source.indexOf('`;',cssStart));
  assert.match(css,/\.dcm \.dcm-dialog-card\{inline-size:min\(100%,28rem\)/);
  assert.match(css,/\.dcm \.dcm-dialog-row\{display:flex;flex-direction:column;gap:6px/);
  // Line 1: reference, tier, savings, timestamp. Line 2: button left, state right.
  assert.match(source,/h\('div',\{className:'dcm-dialog-line'\},\s*h\('strong',\{className:'dcm-block-ref'\}/);
  assert.match(source,/h\('div',\{className:'dcm-dialog-line dcm-dialog-line-end'\}/);
  // The badge must reach the right edge on every row, with or without a button.
  assert.match(css,/\.dcm \.dcm-dialog-line>\.dcm-state\{margin-inline-start:auto;flex:none\}/);
  assert.match(css,/\.dcm \.dcm-dialog-line-end\{flex-wrap:nowrap\}/);
});

test('a footer without a drill-down keeps a left note and a right-aligned time',()=>{
  assert.match(source,/const footNote=b=>\{/);
  assert.match(source,/h\('span',\{className:'dcm-muted dcm-foot-note'\},footNote\(b\)\)/);
  assert.match(source,/h\('span',\{className:'dcm-muted dcm-foot-time'\},time\(b\.time\)\)/);
  assert.match(source,/h\('span',\{className:'dcm-muted dcm-foot-note'\},footNote\(block\)\)/);
  const cssStart=source.indexOf('const css = `');
  const css=source.slice(cssStart,source.indexOf('`;',cssStart));
  assert.match(css,/\.dcm \.dcm-foot-time\{margin-inline-start:auto;flex:none;font-variant-numeric:tabular-nums\}/);
});

test('clicking a card body or a dialog row opens the summary body',()=>{
  assert.match(source,/const openSummary=block=>setSummaryBlock\(block\.id\)/);
  assert.match(source,/h\('div',\{className:'dcm-block-open',onClick:\(\)=>openSummary\(b\)\}/);
  assert.match(source,/h\('pre',\{className:'dcm-summary-body'\},summaryAnchor\.summaryText\)/);
  assert.match(source,/t\('noSummaryBody'\)/);
  // The body rides the projection and remains bounded; v3 replays older samples.
  assert.match(modelSource,/summaryText: summaryText \? summaryText\.slice\(0, MAX_SUMMARY_CHARS\) : null/);
  assert.match(indexSource,/summaryText: s\(\)/);
  assert.match(indexSource,/stateVersion: 3/);
});

test('the entire lineage row opens its summary without intercepting drill-down',()=>{
  const row=source.slice(source.indexOf('dialogList.map(block=>'),source.indexOf('const summaryAnchor='));
  assert.match(row,/className:'dcm-dialog-row','data-status':block\.status\},/,'the row itself must not intercept the drill-down click');
  assert.match(row,/h\('button',\{type:'button',className:'dcm-dialog-summary','aria-label':`\$\{t\('summaryTitle'\)\} · \$\{block\.ref\|\|block\.id\}`,'aria-haspopup':'dialog',onClick:event=>\{lineageSummaryTrigger\.current=event\.currentTarget;openSummary\(block\)\}\}\),/);
  assert.match(row,/h\('button',\{type:'button',className:'dcm-lineage','aria-haspopup':'dialog',onClick:\(\)=>drillInto\(block\.id\)\}/);
  assert.match(source,/\.dcm-dialog-row\{[^}]*position:relative;isolation:isolate/);
  assert.match(source,/\.dcm-dialog-row>button\.dcm-dialog-summary\{position:absolute;inset:-1px;z-index:1;[^}]*background:transparent/);
  assert.match(source,/\.dcm-dialog-line-end \.dcm-lineage\{position:relative;z-index:2/);
  assert.match(source,/ref:focusLineage/);
  assert.match(source,/\(trigger\?\.isConnected\?trigger:node\)\.focus\(\{preventScroll:true\}\)/,'closing the summary returns focus to its row without scrolling');
});

test('drilling into a row keeps a back button that returns to the previous anchor',()=>{
  assert.match(source,/const drillInto=id=>\{setDialogStack\(stack=>\[\.\.\.stack,dialogBlock\]\);setDialogBlock\(id\);\};/);
  assert.match(source,/const canGoBack=dialogStack\.length>0;/);
  assert.match(source,/canGoBack\?h\('button',\{type:'button',onClick:drillBack\},t\('backDialog'\)\):null/);
  assert.match(source,/onClick:\(\)=>\{setDialogStack\(\[\]\);setDialogBlock\(b\.id\)\}/,'opening from the list starts a fresh stack');
});
test('block list renders each block as a card with the state beside its reference',()=>{
  assert.match(source,/h\('article',\{key:b\.id,className:'dcm-block','data-status':b\.status,/);
  assert.match(source,/h\('span',\{className:'dcm-state','data-status':b\.status\},t\(statusKey\[b\.status\]\)\)/);
  assert.match(source,/className:'dcm-blocklist'/);
  assert.doesNotMatch(source,/h\('tr',\{key:b\.id/,'block rows must not be a table');
  const cssStart=source.indexOf('const css = `');
  const css=source.slice(cssStart,source.indexOf('`;',cssStart));
  assert.match(css,/\.dcm \.dcm-blockhead|\.dcm \.dcm-block-head/);
  assert.match(css,/\.dcm \.dcm-block-head \.dcm-state\{margin-inline-start:auto;flex:none\}/);
  assert.match(css,/\.dcm-state\[data-status="resident"\]\{border-color:var\(--dsw-alias-state-success-primary\)/);
  assert.match(css,/\.dcm \.dcm-block\[data-status="folded"\] \.dcm-block-topic/);
});
test('block cards never need horizontal scrolling to reveal the state',()=>{
  const cssStart=source.indexOf('const css = `');
  const css=source.slice(cssStart,source.indexOf('`;',cssStart));
  assert.match(css,/\.dcm \.dcm-blocklist\{display:grid;grid-template-columns:repeat\(auto-fill,minmax\(min\(100%,18rem\),1fr\)\)/);
  assert.match(css,/@container\(min-width:60rem\)\{\.dcm \.dcm-blocklist\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}\}/);
  assert.match(css,/@container\(min-width:40rem\) and \(max-width:59\.99rem\)\{\.dcm \.dcm-blocklist\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}\}/);
  // Parent chips and the toggle share one fixed height; the host button min-height must not stretch them.
  assert.match(css,/\.dcm-parents>code\{display:inline-flex;align-items:center;height:22px/);
  assert.match(css,/\.dcm \.dcm-parents>button\.dcm-parents-more\{display:inline-flex;align-items:center;height:22px;min-height:22px/);
  assert.match(css,/\.dcm \.dcm-block-head\{display:flex;align-items:center;gap:8px;flex-wrap:wrap/);
  assert.match(css,/\.dcm \.dcm-block-facts\{display:flex;flex-wrap:wrap/);
  assert.ok(!/\.dcm-blocklist[^}]*overflow-x:auto/.test(css),'the block list must not scroll horizontally');
});
