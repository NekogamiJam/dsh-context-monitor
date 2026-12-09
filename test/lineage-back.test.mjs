import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../client.js',import.meta.url),'utf8');

// The dialog stack stores ANCESTORS of the current anchor. Drill-back must
// restore the anchor it pops; reading the post-pop top instead leaves null and
// closes the dialog (the v0.3.0 bug).
const start=source.indexOf('const drillInto=');
const end=source.indexOf('const closeDialog=',start);
assert.ok(start>0&&end>start,'drill helpers are present');

function harness(initialStack,initialBlock){
  const state={stack:[...initialStack],block:initialBlock,closed:false};
  const setDialogStack=fn=>{state.stack=fn(state.stack);};
  const setDialogBlock=value=>{state.block=value;};
  const dialogBlock=state.block;
  const body=source.slice(start,end)
    .replace(/setDialogStack/g,'setDialogStack')
    .replace(/setDialogBlock/g,'setDialogBlock');
  const factory=new Function('setDialogStack','setDialogBlock','dialogBlock',
    `${body}\nreturn {drillInto,drillBack,closeDialog:null};`);
  const api=factory(setDialogStack,setDialogBlock,dialogBlock);
  return {state,api};
}

test('drillBack returns to the parent anchor instead of closing the dialog',()=>{
  const h=harness(['T3'],'T2');
  h.api.drillBack();
  assert.equal(h.state.block,'T3','back must restore the popped ancestor');
  assert.deepEqual(h.state.stack,[]);
});

test('drillBack walks a multi-level chain one step at a time',()=>{
  const h=harness(['top','mid'],'leaf');
  h.api.drillBack();
  assert.equal(h.state.block,'mid','first back -> mid');
  assert.deepEqual(h.state.stack,['top']);
  h.api.drillBack();
  assert.equal(h.state.block,'top','second back -> top');
  assert.deepEqual(h.state.stack,[]);
});

test('drillBack on an empty stack keeps the current anchor open',()=>{
  const h=harness([],'only');
  h.api.drillBack();
  assert.equal(h.state.block,'only','no push means back is a no-op, never a close');
  assert.deepEqual(h.state.stack,[]);
});

test('drillInto pushes the current anchor so back can restore it',()=>{
  const h=harness([],'T3');
  h.api.drillInto('T2');
  assert.equal(h.state.block,'T2');
  assert.deepEqual(h.state.stack,['T3']);
  h.api.drillBack();
  assert.equal(h.state.block,'T3');
});

test('closeDialog is still the only path that clears the dialog',()=>{
  const close=source.slice(source.indexOf('const closeDialog='),source.indexOf('const canGoBack=',source.indexOf('const closeDialog=')));
  assert.match(close,/setDialogBlock\(null\)/);
  assert.doesNotMatch(source.slice(start,end),/setDialogBlock\(null\)/,'drillBack must not null the anchor');
});
