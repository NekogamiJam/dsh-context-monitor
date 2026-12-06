import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../client.js',import.meta.url),'utf8');
const parent={name:'acp-prune',hint:'status | compress | decompress | config',section:'Commands'};
const other={name:'model'};
const shortNames=['acp-prune status','acp-prune compress','acp-prune decompress'];
const names=rows=>Array.from(rows,row=>row.name);
const session={sessionId:'s1'};
const req=(position='leading',query='')=>({position,query,signal:new AbortController().signal});

function mountMenu(nativeCandidates,{supported=true}={}) {
  const listeners=new Set();
  let snapshot={status:'ready',value:{}};
  let factory;
  let detach=()=>{};
  let refreshes=0;
  const form={getSnapshot:()=>snapshot,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
  const ordinaryPick={claim:{name:'acp-prune'}};
  const nativePick=()=>ordinaryPick;
  const command={trigger:'/',name:'command',candidates:nativeCandidates,onPick:nativePick,matchSpace:()=>ordinaryPick};
  if(!supported)Object.freeze(command);
  runInNewContext(source,{window:{__ModuleLoader__:{load(entry){factory=entry.factory;}}}});
  const plugin=factory(()=>({Component:class {}}));
  plugin.apply({
    get:name=>name==='inputTriggers'?{live:{sources:[command],controllers:{values:[{refreshOpenMenu(){refreshes+=1;}}]}}}:undefined,
    effect(fn){const dispose=fn();if(fn.name==='attachAcpShortcuts'&&dispose)detach=dispose;},
    locale:{register(){},bind:()=>x=>x},slots:{inject(){}},
    configForms:{get:()=>form},
  });
  return {command,ordinaryPick,detach,refreshes:()=>refreshes,
    set(value,status='ready') {snapshot={status,value:{showAcpCommandShortcuts:value}};for(const listener of listeners)listener();},
  };
}

test('shortcuts default off and follow the exact host result for query, position and session',async()=>{
  const original=async (s,r)=>s.sessionId==='s1'&&r.position==='leading'&&['','acp'].includes(r.query)?[other,parent]:[other];
  const f=mountMenu(original);
  assert.deepEqual(names(await f.command.candidates(session,req())),['model','acp-prune']);
  f.set(true,'loading');
  assert.deepEqual(names(await f.command.candidates(session,req())),['model','acp-prune']);
  f.set(true);
  for(const query of ['','acp']){
    const rows=await f.command.candidates(session,req('leading',query));
    assert.deepEqual(names(rows),['model','acp-prune',...shortNames]);
    assert.equal(rows[1],parent);
    assert.ok(rows.slice(2).every(row=>row.section===parent.section));
  }
  assert.deepEqual(names(await f.command.candidates(session,req('inline'))),['model']);
  assert.deepEqual(names(await f.command.candidates(session,req('leading','unmatched'))),['model']);
  assert.deepEqual(names(await f.command.candidates({sessionId:'s2'},req())),['model']);
  f.set(false);
  assert.deepEqual(names(await f.command.candidates(session,req())),['model','acp-prune']);
  assert.equal(f.refreshes(),3);
  f.detach();
  assert.equal(f.command.candidates,original);
  assert.equal(f.command.onPick({candidate:parent}),f.ordinaryPick);
});

test('only a current shortcut pick stages text through the native span guard',async()=>{
  const f=mountMenu(async()=>[parent]);
  f.set(true);
  const [base,...shortcuts]=await f.command.candidates(session,req());
  const pick={candidate:base,session,position:'leading',via:'menu',action:'pick'};
  assert.equal(f.command.onPick(pick),f.ordinaryPick);
  for(const candidate of shortcuts){
    assert.equal(f.command.onPick({...pick,candidate})?.text,`/${candidate.name} `);
    assert.equal(f.command.onPick({...pick,candidate,position:'inline'}),undefined);
    assert.equal(f.command.onPick({...pick,candidate,session:{sessionId:'s2'}}),undefined);
  }
  f.command.matchSpace=()=>undefined;
  assert.equal(f.command.onPick({...pick,candidate:shortcuts[0]}),undefined);
  f.command.matchSpace=()=>f.ordinaryPick;
  f.set(false);
  assert.equal(f.command.onPick({...pick,candidate:shortcuts[0]}),undefined);
  f.detach();
});

test('unsupported source shape and disabled or aborted pending results add no rows',async()=>{
  const frozen=mountMenu(async()=>[parent],{supported:false});
  frozen.set(true);
  assert.deepEqual(names(await frozen.command.candidates(session,req())),['acp-prune']);
  const f=mountMenu(async()=>[parent]);
  f.set(true);
  const pending=f.command.candidates(session,req());
  f.set(false);
  assert.deepEqual(names(await pending),['acp-prune']);
  f.set(true);
  const abort=new AbortController();
  const cancelled=f.command.candidates(session,{...req(),signal:abort.signal});
  abort.abort();
  assert.deepEqual(names(await cancelled),['acp-prune']);
  f.detach();
});
