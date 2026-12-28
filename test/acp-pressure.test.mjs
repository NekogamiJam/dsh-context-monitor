import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';

// Exercise the code shipped inside the generated adapter without installing DSH.
// The isolated Web smoke additionally exercises the actual event and model seams.
const engine=readFileSync(new URL('../acp/vendor/engine.js',import.meta.url),'utf8');
const start=engine.indexOf('var matches =',engine.indexOf('// src/pressure-calibration.ts'));
const end=engine.indexOf('// src/prompts.ts',start);
assert.ok(start>=0&&end>start);
const {billedInput,nextPressureAnchor,calibratedTokens,PressureCalibration,pressureLine,nudgePressureFeedback}=new Function(
  'isDeepStrictEqual','defaultCountTokens','eventAtOf','liveRoute','selectedRoute',
  `${engine.slice(start,end)}; return {billedInput,nextPressureAnchor,calibratedTokens,PressureCalibration,pressureLine,nudgePressureFeedback};`,
)(isDeepStrictEqual,text=>Math.ceil(text.length/4),(session,seq)=>session.events.get(seq),agent=>agent.route,agent=>agent.selected);

const policyStart=engine.indexOf('function kernelConfigFor(');
const policyEnd=engine.indexOf('// src/nudge.ts',policyStart);
const configStart=engine.indexOf('function defaultConfig(');
const configEnd=engine.indexOf('function validateConfig(',configStart);
const decisionStart=engine.indexOf('function resolveAdaptiveGrowth(');
const decisionEnd=engine.indexOf('function computeContextBreakdown(',decisionStart);
assert.ok(policyStart>=0&&policyEnd>policyStart&&configStart>=0&&configEnd>configStart&&decisionStart>=0&&decisionEnd>decisionStart);
const {nudgePolicyForWindow,decideNudge,defaultConfig}=new Function('activeBlocks','activeBlockSpans','computeContextBreakdown',
  `${engine.slice(configStart,configEnd)}${engine.slice(policyStart,policyEnd)}${engine.slice(decisionStart,decisionEnd)};return {nudgePolicyForWindow,decideNudge,defaultConfig};`,
)(()=>[],()=>[],()=>({}));
const balanced={modelContextLimit:922000,nudgeMinContextLimitPct:.45,nudgeMaxContextLimitPct:.7,nudgeEmergencyThresholdPct:.85};
const inferred={source:'projection',limit:922000,rawLimit:1050000,outputReserved:128000};
const decide=(config,tokenCount,pending=10000)=>decideNudge({config,tokenCount,tokenCountSource:'usage',messages:[],countTokens:()=>0,
  state:{nudge:{lastNudgeShownTokens:0,lastPerMessageNudgeTokens:0,lastShownByTier:{}}},
  recommendation:{recommendedRanges:[{tokens:pending,chars:4*pending}],contextRanges:{protected:[]}},
});

test('all three nudge waterlines use the full automatic window while other kernel budgets stay unchanged',()=>{
  const {config,limit,maxPct}=nudgePolicyForWindow(balanced,inferred);
  assert.equal(limit,1050000);
  assert.equal(maxPct,.7);
  const base=nudgePolicyForWindow(balanced,{source:'explicit',limit:922000}).config;
  assert.deepEqual(config,{...base,nudge:{...base.nudge,minContextLimitPct:472500/922000,maxContextLimitPct:735000/922000,emergencyThresholdPct:892500/922000}});
  assert.equal(decide(config,472499,51000).shouldInject,false);
  assert.equal(decide(config,472500,51000).shouldInject,true);
  assert.equal(decide(config,734999).shouldInject,false);
  assert.equal(decide(config,735000).shouldInject,true);
  assert.equal(decide(config,892499).breakdown.emergencyOverride,0);
  const emergency=decide(config,892500);
  assert.equal(emergency.breakdown.emergencyOverride,1);
  assert.equal(emergency.breakdown.minPressureBenefit,decide(base,892500).breakdown.minPressureBenefit);
  assert.equal(emergency.breakdown.minPressureBenefit,9220);
  assert.match(pressureLine({tokens:735000,source:'host projection'},inferred),/735,000 \/ 922,000 tokens available \(80%\)/);
});

test('explicit and fallback limits still work; a high output reservation does not clamp waterlines to the input budget',()=>{
  for(const window of [{source:'explicit',limit:50000},{source:'default',limit:128000},{source:'auto',limit:200000}]) {
    const {config,limit}=nudgePolicyForWindow(balanced,window);
    assert.equal(limit,window.limit);
    assert.equal(config.modelContextLimit,window.limit);
    assert.equal(config.nudge.emergencyThresholdPct,.85);
  }
  const {config}=nudgePolicyForWindow(balanced,{source:'auto',limit:131072,rawLimit:262144,outputReserved:131072});
  assert.equal(config.nudge.maxContextLimitPct,1.4);
  assert.equal(decide(config,131072).breakdown.overLimit,0);
  assert.equal(decide(config,183501).breakdown.overLimit,1);
  assert.deepEqual(config.truncate,defaultConfig(131072).truncate);
});

const route={provider:'p',model:'m'};
const stamp=(surface,header={tools:[]})=>({route,header,surface});

test('calibration uses all disjoint input buckets, never output or a fabricated zero',()=>{
  assert.equal(billedInput({inputTokens:201,cacheReadTokens:800,cacheWriteTokens:200,outputTokens:99}),1201);
  assert.equal(billedInput({inputTokens:0,cacheReadTokens:14}),14);
  assert.equal(billedInput({inputTokens:0}),undefined);
  assert.equal(billedInput({inputTokens:10,cacheReadTokens:-1}),undefined);
  assert.equal(billedInput({inputTokens:Number.MAX_SAFE_INTEGER,cacheWriteTokens:1}),undefined);
});

test('paired deltas cancel fixed overhead and smooth the slope without delaying a fold',()=>{
  const seed=nextPressureAnchor(undefined,stamp(1200),7400);
  const close=nextPressureAnchor(seed,stamp(1400),7800);
  assert.equal(calibratedTokens(close,1600),undefined);
  const fit=nextPressureAnchor(close,stamp(2200),9400);
  assert.equal(fit.ratio,2);
  assert.equal(calibratedTokens(fit,1500),8000);
  const smoothed=nextPressureAnchor(fit,stamp(3200),10400);
  assert.equal(smoothed.ratio,1.7);
  assert.equal(calibratedTokens(smoothed,3700),11250);
});

test('mismatched request configuration or an implausible sample cannot supply a calibrated reading',()=>{
  const seed=nextPressureAnchor(undefined,stamp(1200),7400);
  const fit=nextPressureAnchor(seed,stamp(2200),9400);
  assert.equal(nextPressureAnchor(fit,stamp(3200),90),undefined);
  const newHeader=nextPressureAnchor(fit,stamp(3200,{tools:['extra']}),11400);
  assert.equal(calibratedTokens(newHeader,4200),undefined);
  const switched=nextPressureAnchor(fit,{...stamp(3200),route:{provider:'p',model:'m2'}},11400);
  assert.equal(calibratedTokens(switched,4200),undefined);
  assert.equal(calibratedTokens({...fit,input:100},0),undefined);
});

test('stream settlement requires exact live attempt and seq, without inheriting calibration on fork',()=>{
  const c=new PressureCalibration();
  let surface=[];
  const session={events:new Map(),deriveMessages:()=>surface,requestHeader:()=>header};
  const header={tools:[]};
  const agent={session,route,selected:route};
  const begin=(step,chars)=>{
    surface=[{content:[{type:'text',text:'a'.repeat(chars)}]}];
    c.observe(agent,{type:'start',attemptId:`a${step}`,turn:1,step});
  };
  const finish=(step,input,extra={})=>{
    session.events.set(step,{type:'assistant/message',data:{turn:1,step,message:{source:route},usage:{inputTokens:input},...extra}});
    c.observe(agent,{type:'end',attemptId:`a${step}`,outcome:{kind:'committed',eventType:'assistant/message',seq:step}});
  };
  begin(1,4000);finish(1,6200);
  begin(2,8000);finish(2,8200);
  assert.equal(c.read(agent).tokens,8200);
  assert.equal(c.read({session,route,selected:route}),undefined);
  assert.equal(c.read(agent,{provider:'p',model:'other'}),undefined);
  assert.equal(c.read(agent,route,[{content:[{type:'image'}]}]),undefined);
  begin(3,10000);finish(3,9300,{step:99});
  assert.equal(c.read(agent),undefined);
  begin(4,12000);finish(4,10200);
  begin(5,16000);finish(5,12200,{interrupted:true});
  assert.equal(c.read(agent),undefined);
});

function switchFixture() {
  const calibration=new PressureCalibration();
  const header={tools:[]}; // Keep the header identical so only the route can trigger a reset.
  let surface=[];
  const session={events:new Map(),deriveMessages:()=>surface,requestHeader:()=>header};
  const agent={session,route,selected:route};
  const begin=(step,chars,live=agent.selected)=>{
    agent.route=live;
    surface=[{content:[{type:'text',text:'a'.repeat(chars)}]}];
    calibration.observe(agent,{type:'start',attemptId:`a${step}`,turn:1,step});
  };
  const finish=(step,input,source=agent.route)=>{
    session.events.set(step,{type:'assistant/message',data:{turn:1,step,message:{source},usage:{inputTokens:input}}});
    calibration.observe(agent,{type:'end',attemptId:`a${step}`,outcome:{kind:'committed',eventType:'assistant/message',seq:step}});
  };
  const select=next=>{agent.selected=next;calibration.select(session,next);};
  begin(1,4000);finish(1,6200);
  begin(2,8000);finish(2,8200);
  return {calibration,agent,begin,finish,select};
}

for(const [kind,newRoute] of [['model',{provider:'p',model:'m2'}],['provider',{provider:'p2',model:'m'}]]) {
  test(`switching ${kind} in one session spends two fresh samples before calibrating again`,()=>{
    const {calibration:c,agent,begin,finish,select}=switchFixture();
    assert.equal(c.read(agent,route,[{content:[{type:'text',text:'a'.repeat(3968)}]}]).tokens,10200);
    select(newRoute);
    assert.equal(c.read(agent),undefined,'selection changes before request/context');
    assert.equal(c.read(agent,route),undefined,'an old captured route cannot recover the old slope');
    begin(3,12000);finish(3,11000);
    assert.equal(c.read(agent),undefined,'one settlement only seeds the new fit');
    begin(4,16000);finish(4,11500);
    assert.deepEqual(c.read(agent,newRoute,[{content:[{type:'text',text:'a'.repeat(3968)}]}]),
      {tokens:12000,source:'calibrated',lastInput:11500},'forecast uses the new 0.5 slope, not the old 2.0 slope');
  });
}

test('idle A → B → A invalidates calibration; a late A settlement cannot train B',()=>{
  const {calibration:c,agent,begin,finish,select}=switchFixture();
  const other={provider:'p',model:'m2'};
  select({...route,reasoningEffort:'high'});
  assert.equal(c.read(agent).tokens,8200,'effort alone is not a tokenizer route switch');
  select(other);select(route);
  assert.equal(c.read(agent),undefined,'old fit must not revive even without an intervening request');
  begin(3,12000);
  select(other);
  begin(4,16000);
  finish(3,10200,route);
  finish(4,11500);
  assert.equal(c.read(agent),undefined);
  begin(5,20000);finish(5,12000);
  assert.equal(c.read(agent).lastInput,12000,'the late frame did not destroy the valid new pending request');
});

test('the pressure gate skips the old host projection until the selected route is live',()=>{
  const {calibration:c,agent,select,begin,finish}=switchFixture();
  const marker=engine.indexOf('function readPressure(');
  assert.ok(marker>=0);
  const next=engine.indexOf('function resolveTokenCount(',marker);
  assert.ok(next>marker);
  const readPressure=new Function('selectedRoute','liveRoute','defaultCountTokens',
    `${engine.slice(marker,next)}; return readPressure;`)(a=>a.selected,a=>a.route,text=>Math.ceil(text.length/4));
  let projected=900000;
  agent.ctx={get:name=>name==='sessionProjections'
    ? {snapshot:()=>({values:{contextPressure:{projectedTokens:projected}}})}
    : {measure:()=>({surfaceTokens:7000})}};
  assert.equal(readPressure(agent,[],c).source,'calibrated');
  const other={provider:'p',model:'m2'};
  select(other);
  assert.deepEqual(readPressure(agent,[],c),{tokens:7000,source:'local estimate'});
  projected=11300;
  begin(3,12000);finish(3,11000);
  assert.deepEqual(readPressure(agent,[],c),{tokens:11300,source:'host projection'});
  begin(4,16000);finish(4,11500);
  assert.deepEqual(readPressure(agent,[],c),{tokens:11500,source:'calibrated',lastInput:11500});
});

test('the deployed engine observes selection events and pre-step routes before its nudge gate',()=>{
  assert.match(engine,/if \(event.type === "model\/selection"\) env.calibration\?\.select\(session, event.data\)/);
  assert.match(engine,/env.calibration\?\.select\(session, payload.modelSelection\)/);
});

test('pressure feedback reports the known budget without clamping actual overage or implying a fallback is observed',()=>{
  const reading={tokens:63000,source:'calibrated',lastInput:60000};
  assert.match(pressureLine(reading,{source:'auto',limit:60000}),/63,000 \/ 60,000 tokens available \(105%\).*last settled input 60,000/);
  const fallback=pressureLine(reading,{source:'default',limit:128000});
  assert.match(fallback,/input budget unknown/);
  assert.doesNotMatch(fallback,/%/);
});

test('injected nudge shows the full context first and the available input budget as a separate note',()=>{
  const reading={tokens:146693,source:'host projection'};
  const window={source:'projection',limit:917504,rawLimit:1048576,outputReserved:131072};
  const {limit}=nudgePolicyForWindow(balanced,window);
  assert.equal(nudgePressureFeedback(reading,window,limit),[
    'Estimated context occupancy: 146,693 / 1,048,576 tokens (14%) [host projection].',
    'Input budget after reserving 131,072 output tokens: 917,504 tokens.',
  ].join('\n'));
  assert.match(pressureLine(reading,window),/146,693 \/ 917,504 tokens available \(16%\)/);
  const nudge=engine.slice(engine.indexOf('function buildNudge('),engine.indexOf('function buildNudgeText('));
  assert.match(nudge,/const feedback = nudgePressureFeedback\(reading, window, nudgeLimit\)/);
  assert.doesNotMatch(nudge,/Nudge thresholds use the full/);
});

test('nudge copy distinguishes configured limits and never presents a fallback as a measured window',()=>{
  const reading={tokens:63000,source:'calibrated',lastInput:60000};
  assert.equal(nudgePressureFeedback(reading,{source:'explicit',limit:60000},60000),
    'Estimated context occupancy (configured limit): 63,000 / 60,000 tokens (105%) [calibrated]; last settled input 60,000 tokens.');
  assert.equal(nudgePressureFeedback(reading,{source:'default',limit:128000},128000),
    'Estimated context occupancy: 63,000 / context window unknown [calibrated]; last settled input 60,000 tokens.');
  assert.equal(nudgePressureFeedback(reading,{source:'auto',limit:100000},100000),
    'Estimated context occupancy: 63,000 / 100,000 tokens (63%) [calibrated]; last settled input 60,000 tokens.');
});
