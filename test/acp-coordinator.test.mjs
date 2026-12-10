import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

// Bound the politeness waits for the whole suite: these tests assert that a
// hung drain/operation cannot stall a swap, so the bounds must be reachable
// inside the test timeout.
process.env.DCM_ACP_DRAIN_TIMEOUT_MS ??= '300';
process.env.DCM_ACP_OPS_TIMEOUT_MS ??= '300';

const { AcpCoordinator } = await import('../acp/coordinator.js');
const { ACP_PRESETS, parseAcpConfig, presetOf } = await import('../acp/config.js');

function makeScope(c, injectFailure) {
  return {
    mounted:0,
    async mount(config,token) {
      assert.equal(this.mounted,0,'never two backends in one scope');
      if(injectFailure?.(config))throw new Error('fixture mount rejection');
      this.mounted++;this.token=token;this.runtime=c.runtime(token,config.enabled,config);this.mode=config.enabled;
    },
    async unmount(){if(this.token)this.token.released=true;this.mounted=0;},
  };
}

test('balanced defaults and exact five presets, custom, incorrect ordering and hidden threshold overrides',()=>{
  assert.deepEqual(Object.values(ACP_PRESETS).map(Object.values),[[.55,.78,.93],[.50,.75,.90],[.45,.70,.85],[.40,.60,.78],[.30,.50,.70]]);
  assert.equal(parseAcpConfig({}).enabled,true);
  assert.equal(presetOf(parseAcpConfig({})),'balanced');
  assert.equal(presetOf(parseAcpConfig({...ACP_PRESETS.aggressive})), 'aggressive');
  assert.equal(presetOf(parseAcpConfig({nudgeMinContextLimitPct:.27})), 'custom');
  assert.throws(()=>parseAcpConfig({nudgeMinContextLimitPct:.9}), /Require min/);
  assert.throws(()=>parseAcpConfig({coreOverrides:{nudge:{minContextLimitPct:.02}}}), /three main threshold/);
  assert.throws(()=>parseAcpConfig({autoNudge:1}));
  assert.throws(()=>parseAcpConfig({maxOverflowRetries:-1}));
});

test('coordinator waits for all scopes, drains existing operations, and gates stale backend handles',async()=>{
  const c=new AcpCoordinator({required:['a','b']});
  const a=makeScope(c),b=makeScope(c);
  c.attach('a',a);
  await c.idle();assert.equal(c.status().phase,'blocked');assert.equal(a.mode,false);
  c.attach('b',b);
  await c.idle();assert.equal(c.status().phase,'on');assert.equal(a.mode,true);assert.equal(b.mode,true);
  let release;
  const previous=a.runtime;
  const op=previous.runOperation('compress',async()=>{
    await new Promise(resolve=>{release=resolve;});
    assert.equal(previous.runOperation('compress',()=>7),7,'existing operation may finish nested calls');
  });
  const switching=c.request({enabled:false});
  await setImmediate();
  assert.equal(c.status().phase,'switching');
  assert.equal(previous.runOperation('nudge',()=>assert.fail()),null);
  assert.throws(()=>previous.runOperation('compress',()=>assert.fail()),/暂不可用/);
  assert.equal(a.mode,true);assert.equal(b.mode,true);
  let finishCleanup;
  const cleanup=previous.runOperation('cleanup',()=>new Promise(resolve=>{finishCleanup=resolve;}));
  release();await op;
  assert.equal(c.status().phase,'switching','pair cleanup can finish after new writes close');
  assert.equal(c.status().configApplied,false);
  finishCleanup();await cleanup;await switching;
  assert.equal(c.status().configApplied,true);
  assert.throws(()=>previous.runOperation('cleanup',()=>assert.fail()),/暂不可用/);
  assert.equal(c.status().phase,'off');assert.equal(a.mode,false);assert.equal(b.mode,false);
  assert.throws(()=>previous.runOperation('read',()=>assert.fail()),/暂不可用/);
  await c.dispose();
});

test('external conflict blocks new ACP, a failed mount rolls back the whole cohort',async()=>{
  let conflict='external-compaction';const errors=[];
  const c=new AcpCoordinator({required:['a','b'],block:()=>conflict,report:e=>errors.push(e)});
  const a=makeScope(c),b=makeScope(c,cfg=>cfg.enabled && cfg.maxOverflowRetries===99);
  c.attach('a',a);c.attach('b',b);await c.idle();assert.equal(c.status().reason,conflict);
  conflict=null;await c.recheck();assert.equal(c.status().phase,'on');
  await c.request({maxOverflowRetries:99});assert.equal(c.status().phase,'blocked');assert.equal(c.status().reason,'activation-failed');
  assert.equal(a.runtime.readConfig().maxOverflowRetries,1);assert.equal(b.runtime.readConfig().maxOverflowRetries,1);
  assert.equal(c.status().effectiveEnabled,true);assert.equal(errors.length,1);
  await c.dispose();
});

test('a conflict discovered while draining prevents ACP admission',async()=>{
  let blocker=null, releaseDrain, paused=false;
  const c=new AcpCoordinator({required:['a'],block:()=>blocker,drain:()=>paused?new Promise(resolve=>{releaseDrain=resolve;}):undefined});
  const a=makeScope(c);
  c.attach('a',a);await c.idle();
  await c.request({enabled:false});
  paused=true;
  const enable=c.request({enabled:true});
  await setImmediate();
  assert.equal(c.status().phase,'switching');
  blocker='external-compaction'; paused=false; releaseDrain();
  await enable;
  assert.equal(c.status().reason,blocker);
  assert.equal(c.status().effectiveEnabled,false);
  assert.equal(a.mode,false);
  await c.dispose();
});

test('dispose interrupts a drain stuck on an Agent turn instead of deadlocking unload',async()=>{
  let releaseDrain,paused=false;
  const c=new AcpCoordinator({required:['a'],drain:()=>paused?new Promise(resolve=>{releaseDrain=resolve;}):undefined});
  const a=makeScope(c);
  c.attach('a',a);await c.idle();
  paused=true;
  const switching=c.request({enabled:false});
  await setImmediate();
  assert.equal(c.status().phase,'switching');
  const disposed=c.dispose();
  const finished=await Promise.race([disposed.then(()=>'disposed'),new Promise(resolve=>setTimeout(()=>resolve('timed-out'),2000))]);
  assert.equal(finished,'disposed','unload must not wait for the blocked drain');
  releaseDrain?.();
  await switching;await disposed;
  assert.equal(a.mounted,0);
});

test('a drain that never settles cannot stall the coordinator',async()=>{
  // v0.3.2/v0.3.3 hang, as measured in a real Cordis Context (scripts/acp-unload-smoke.mjs):
  // while ANY non-idle Agent exists, `whenIdle()` does not settle, and the old
  // #drained() awaited it without a bound. Mount itself then never reached 'on',
  // so `c.idle()` never resolved — the Host looked frozen.
  const c=new AcpCoordinator({required:['a'],drain:()=>new Promise(()=>{})});
  const a=makeScope(c);
  c.attach('a',a);
  const settled=await Promise.race([
    c.idle().then(()=>'settled'),
    new Promise(resolve=>setTimeout(()=>resolve('timed-out'),5000)),
  ]);
  assert.equal(settled,'settled','a hung drain must not block the swap');
  assert.equal(c.status().phase,'on','the backend still becomes active');
  assert.equal(a.mounted,1);
  await c.dispose();
});

test('an in-flight operation that never settles cannot stall the swap',async()=>{
  // The old #apply() spun `while (this.#ops.size)` forever. One tool call
  // awaiting a turn that is itself awaiting this swap locked the coordinator.
  let releaseDrain;
  const c=new AcpCoordinator({required:['a'],drain:()=>undefined});
  const a=makeScope(c);
  c.attach('a',a);
  await c.idle();
  // Register an operation that never settles by starting a run and holding it.
  const token=a.token;
  const stuck=c.run(token,true,'compress',()=>new Promise(()=>{}));
  const pending=c.request({enabled:false});
  const settled=await Promise.race([
    pending.then(()=>'settled'),
    new Promise(resolve=>setTimeout(()=>resolve('timed-out'),5000)),
  ]);
  assert.equal(settled,'settled','a stuck operation must not block the swap indefinitely');
  releaseDrain?.();
  await Promise.race([stuck.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,10))]);
  await c.dispose();
});

test('detaching a participant never waits for the turn that triggered the unload',async()=>{
  let releaseDrain,paused=false;
  const c=new AcpCoordinator({required:['a'],drain:()=>paused?new Promise(resolve=>{releaseDrain=resolve;}):undefined});
  const a=makeScope(c);
  const detach=c.attach('a',a);
  await c.idle();
  paused=true;
  const detaching=Promise.resolve(detach());
  const finished=await Promise.race([detaching.then(()=>'detached'),new Promise(resolve=>setTimeout(()=>resolve('timed-out'),2000))]);
  assert.equal(finished,'detached','detach must not block on the blocked drain');
  assert.equal(a.mounted,0,'the participant is unmounted after detach');
  releaseDrain?.();
  await c.idle();
});
