import { AsyncLocalStorage } from 'node:async_hooks';
import { isDeepStrictEqual } from 'node:util';
import { parseAcpConfig } from './config.js';

// The presets this package ships a `context-monitor-acp-*` participant row
// for. The 0.3.0-line Web patch adds the fifth built-in `chat` preset and our
// patch defines it (disabled on 0.2.2-* hosts), so the list covers both
// editions; absent presets simply never attach on the older line.
export const MANAGED_PRESETS = Object.freeze(['standard','ptc','minimal','cordis','chat']);
const AUTO = new Set(['nudge','overflow','pressure','prompt']);
/**
 * Upper bound on the politeness drain before a backend swap. Long enough for a
 * normal turn boundary, short enough that a swap requested from inside a turn
 * cannot stall the Host indefinitely. Override for tests.
 */
/**
 * Upper bound on the politeness drain before a backend swap. The drain exists
 * to let a turn touch a clean boundary first; it is NOT a correctness
 * requirement, because the generation token already invalidates the outgoing
 * backend. It must stay well under a turn: the Host requests swaps from inside
 * turns (boot, settings Apply, plugin removal), and an unbounded wait there
 * deadlocked the Host — whenIdle() can never settle while the swap it waits for
 * is the thing blocking the turn.
 */
const DRAIN_TIMEOUT_MS = Number(globalThis.process?.env?.DCM_ACP_DRAIN_TIMEOUT_MS ?? 2_000);
/** Upper bound on waiting for in-flight operations before a backend swap. */
const OPS_TIMEOUT_MS = Number(globalThis.process?.env?.DCM_ACP_OPS_TIMEOUT_MS ?? 10_000);
const IDLE = Object.freeze({requestedEnabled:true,effectiveEnabled:false,phase:'switching',reason:null,revision:0});

/** One coordinator per Host profile. Mounted engines never receive a mutable config object. */
export class AcpCoordinator {
  #scopes = new Map();
  #ops = new Set();
  #lease = new AsyncLocalStorage();
  #tail = Promise.resolve();
  #requested = parseAcpConfig({});
  #applied = parseAcpConfig({enabled:false});
  #snapshot = IDLE;
  #closed = false;
  #admitting = false;
  #generation = 0;
  #block;
  #notify;
  #log;
  #required;
  #cohort;
  #validate;
  #drain;
  #drainAbort=new AbortController();
  #detach=0;

  constructor({block=()=>null, notify=()=>{}, report=()=>{}, validate=()=>{}, drain=()=>{}, required=MANAGED_PRESETS, cohort=null}={}) {
    this.#block=block; this.#notify=notify; this.#log=report; this.#validate=validate; this.#drain=drain; this.#required=required;
    // The set of presets this Host edition actually reports. Defaults to the
    // full managed list; the real host passes the live composition ids, so a
    // preset the edition does not ship (rc.5 has no `chat`) never blocks.
    this.#cohort=cohort ?? (()=>[...this.#required]);
  }
  status() {
    return {...this.#snapshot,configApplied:this.#admitting && isDeepStrictEqual(this.#requested,this.#applied)};
  }
  config() { return structuredClone(this.#applied); }
  requested() { return structuredClone(this.#requested); }
  idle() { return this.#tail; }

  #publish(phase, reason=null, effective=this.#applied.enabled) {
    this.#snapshot = Object.freeze({requestedEnabled:this.#requested.enabled,effectiveEnabled:effective,phase,reason,revision:this.#snapshot.revision+1});
    this.#notify();
  }

  runtime(token, mode, config) {
    return Object.freeze({
      readConfig:()=>structuredClone(config),
      runOperation:(kind,task)=>this.run(token,mode,kind,task),
    });
  }
  run(token, mode, kind, task) {
    if (this.#lease.getStore()?.active && this.#lease.getStore().token===token) return task();
    const generationExists=token.generation===this.#generation && !token.released;
    if (kind==='prompt' && generationExists) return task(); // synchronous effect installation during mount
    if ((!this.#admitting && kind!=='cleanup') || !generationExists || mode !== this.#applied.enabled) {
      if (AUTO.has(kind)) return null;
      throw new Error('上下文压缩暂不可用：配置正在切换或本命令已停用。请重试。');
    }
    const lease={token,active:true};
    let settle;
    const pending=new Promise(resolve=>{settle=resolve;});
    this.#ops.add(pending); // register before task() (which can synchronously call back)
    const release=()=>{lease.active=false;this.#ops.delete(pending);settle();};
    try {
      const value=this.#lease.run(lease,task);
      if (value && typeof value.then==='function') return Promise.resolve(value).finally(release);
      release(); return value;
    } catch(error) { release(); throw error; }
  }

  attach(id, participant) {
    if (!this.#required.includes(id)) throw new Error(`Unexpected ACP preset: ${id}`);
    const rows=this.#scopes.get(id) ?? new Set();
    this.#scopes.set(id,rows);rows.add(participant);
    void this.recheck();
    return async()=>{
      if (!rows.delete(participant)) return;
      if (!rows.size) this.#scopes.delete(id);
      participant.closing=true;
      // Detaching must never wait for the turn that triggered it: that turn only
      // finishes after this hook returns. Bracket the recheck so #drained() skips
      // the politeness wait for the whole swap, then clear it so a later mount
      // keeps the normal drain.
      this.#detach++;
      try {
        await this.recheck();
      } finally {
        this.#detach--;
      }
      await participant.unmount();
    };
  }
  request(next) { this.#requested=parseAcpConfig(next);return this.recheck(); }
  /**
   * Abort a drain that is still waiting for Agent turns. Unloading must never
   * wait for the turn that triggered the unload: whenIdle() settles only after
   * that turn ends, which the unload itself is blocking.
   */
  interruptDrain() { this.#drainAbort.abort(); }
  /**
   * True while a participant is being detached by the Host. Detaching happens
   * inside whatever turn triggered the unload, so waiting for Agent turns here
   * deadlocks exactly like an unguarded dispose() does — and unlike dispose(),
   * the detach hook can run while the coordinator is still open, so the abort
   * signal alone never fires. The flag is the detach-scoped equivalent.
   */
  #detaching() { return this.#detach>0; }
  recheck() {
    if(this.#closed)return this.#tail;
    const next=this.#tail.then(()=>this.#apply());
    this.#tail=next.catch(error=>{
      this.#admitting=false;
      this.#log(error);
      this.#publish('blocked','activation-failed',false);
    });
    return this.#tail;
  }
  #plan(requested) {
    // Only presets the host actually reports are required to be mounted: the
    // 0.3.0-line `chat` preset must not block hosts without it, and a reported
    // but unmounted managed preset (our row failed to apply) still blocks.
    // Compositions mature asynchronously; every attach queues a recheck and the
    // host re-samples during startup, so late-reporting presets are verified.
    const reported=this.#cohort().filter(id=>this.#required.includes(id));
    const expected=reported.every(id=>this.#scopes.get(id)?.size===1);
    const existing=[...this.#scopes.values()].flatMap(rows=>[...rows]).filter(p=>!p.closing);
    const reason=requested.enabled ? (this.#block() ?? (!expected ? 'unmanaged-preset' : null)) : null;
    return {expected,existing,reason,candidate:reason ? {...requested,enabled:false} : requested};
  }
  async #apply() {
    const requested=this.#requested;
    try {this.#validate(requested);}catch(error){
      this.#log(error);this.#publish('blocked','invalid-advanced-config');return;
    }
    let {existing,reason,candidate}=this.#plan(requested);
    if(this.#admitting && this.#snapshot.reason===reason && isDeepStrictEqual(candidate,this.#applied) && existing.every(p=>p.generation===this.#generation)) return;
    this.#admitting=false;
    this.#publish('switching');
    await this.#drained();
    if(this.#closed)return;
    await this.#opsDrained();
    if(this.#closed)return;
    ({existing,reason,candidate}=this.#plan(requested));
    const previous=this.#applied;
    try {
      await this.#replace(existing,candidate);
      this.#admitting=true;
      this.#publish(reason ? 'blocked' : candidate.enabled ? 'on' : 'off',reason);
    } catch(error) {
      this.#log(error);
      try {
        // Hardware/runtime failure is explicit; restore the prior complete cohort
        // only if the same conflict check still permits it.
        const plan=this.#plan(previous);
        await this.#replace(plan.existing,plan.candidate);
        this.#admitting=true;
        this.#publish('blocked','activation-failed');
      } catch(failure) {
        this.#log(failure);
        this.#applied={...previous,enabled:false};
        this.#publish('blocked','activation-failed',false);
      }
    }
  }
  /**
   * Wait for running Agent turns, but never indefinitely: the wait is a
   * politeness delay before the backend swap, not a correctness requirement.
   * When it does not settle in time we proceed anyway — the generation token
   * invalidates the old backend, and `#replace` unmounts it before mounting the
   * next one, so no two backends ever write the same realm.
   *
   * The unbounded form deadlocked the Host: a swap requested from inside a turn
   * (plugin removal, settings change, first mount during boot) waited for that
   * same turn via whenIdle(), and the turn could not finish until the swap did.
   */
  async #drained() {
    if(this.#closed||this.#detaching()||this.#drainAbort.signal.aborted)return;
    const signal=this.#drainAbort.signal;
    let onAbort;
    const aborted=new Promise(resolve=>{onAbort=resolve;signal.addEventListener('abort',onAbort,{once:true});});
    let timer;
    const timedOut=new Promise(resolve=>{timer=setTimeout(resolve,DRAIN_TIMEOUT_MS);});
    try {
      const outcome=await Promise.race([
        Promise.resolve().then(()=>this.#drain()).then(()=>'drained',()=>'drained'),
        aborted.then(()=>'aborted'),
        timedOut.then(()=>'timeout'),
      ]);
      if(outcome==='timeout') this.#log(new Error(`ACP drain did not settle within ${DRAIN_TIMEOUT_MS}ms; continuing with the backend swap`));
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort',onAbort);
    }
  }
  /**
   * Settle in-flight operations before swapping. The old loop re-checked
   * `#ops.size` forever, so one operation that never settled (a tool call
   * awaiting a turn that is itself awaiting this swap) blocked the coordinator
   * permanently. Bound it: a swap that runs with a stale operation still open is
   * safe because the generation token already invalidated it.
   */
  async #opsDrained() {
    const deadline=Date.now()+OPS_TIMEOUT_MS;
    while(this.#ops.size){
      const remaining=deadline-Date.now();
      if(remaining<=0){
        this.#log(new Error(`${this.#ops.size} ACP operation(s) still open after ${OPS_TIMEOUT_MS}ms; continuing with the backend swap`));
        return;
      }
      const outcome=await Promise.race([
        Promise.allSettled([...this.#ops]).then(()=>'settled'),
        new Promise(resolve=>{setTimeout(resolve,OPS_TIMEOUT_MS);}),
      ]);
      if(outcome==='settled')return;
    }
  }
  async #replace(participants,config) {
    const generation=++this.#generation;
    // Dispose every old backend before mounting any new one. There is never
    // more than one provider or set of listeners in a compaction realm.
    const dispose=await Promise.allSettled(participants.map(p=>p.unmount()));
    if(dispose.some(p=>p.status==='rejected'))throw new Error('Could not dispose every compaction backend');
    const mounts=await Promise.allSettled(participants.map(p=>p.mount(config,{generation,released:false})));
    if(mounts.some(p=>p.status==='rejected')) {
      await Promise.allSettled(participants.map(p=>p.unmount()));
      throw mounts.find(p=>p.status==='rejected').reason;
    }
    for (const p of participants) p.generation=generation;
    this.#applied=config;
  }
  async dispose() {
    this.#closed=true;this.#admitting=false;
    // Unload must not wait for a turn that only ends after this unload returns.
    this.interruptDrain();
    // Same bound as #opsDrained: an operation awaiting the very unload that is
    // waiting for it must not hold the Host open. The abort above already
    // invalidated every outstanding token.
    await this.#settleBounded([...this.#ops,this.#tail]);
    await Promise.allSettled([...this.#scopes.values()].flatMap(rows=>[...rows]).map(p=>p.unmount()));
    this.#scopes.clear();
  }
  async #settleBounded(pending) {
    if(!pending.length)return;
    const outcome=await Promise.race([
      Promise.allSettled(pending).then(()=>'settled'),
      new Promise(resolve=>{setTimeout(resolve,OPS_TIMEOUT_MS);}),
    ]);
    if(outcome!=='settled') this.#log(new Error(`ACP unload left ${pending.length} operation(s) open after ${OPS_TIMEOUT_MS}ms; continuing`));
  }
}
