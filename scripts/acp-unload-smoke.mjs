#!/usr/bin/env node
/**
 * Reproduce the Host-side unload hang in a REAL Cordis Context.
 *
 * `dsh plugin remove` only rewrites profile files; it never mounts the plugin,
 * so it cannot reproduce the hang. The hang lives in the running Host: the
 * plugin's Cordis teardown runs while an Agent turn is in flight, and that turn
 * is the very thing the unload is blocking.
 *
 * A keep-alive interval holds the process open for the whole measurement. Without
 * it, an unsettled top-level await makes Node exit with code 13, which looks
 * exactly like a deadlock and hides the difference.
 *
 * Usage (Electron-as-Node, DSH_INSTALL_DIR required):
 *   node scripts/acp-unload-smoke.mjs [--timeout-ms 15000] [--with-turn]
 *
 * Exit: 0 = teardown finished, 3 = teardown timed out (reproduced), 4 = setup error.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const withTurn = args.includes('--with-turn');
const timeoutIndex = args.indexOf('--timeout-ms');
const timeoutMs = Number(timeoutIndex >= 0 ? args[timeoutIndex + 1] : 15000);

const root = process.env.DSH_INSTALL_DIR;
if (!root) throw new Error('DSH_INSTALL_DIR required');
const resolve = createRequire(join(root, 'package.json')).resolve;
const load = key => import(pathToFileURL(resolve(`@deepseek-ai/${key}`)).href);

// Keeps the event loop alive so a hung await reports as "timed out" (exit 3)
// instead of "unsettled top-level await" (exit 13).
const keepAlive = setInterval(() => {}, 250);

const [{ Context, Service }, { default: Typert }, { default: AgentCommands }, { ContextMonitorAcp }] =
  await Promise.all([load('cordis'), load('dsh-typert-registry'), load('dsh-commands'), import('../acp/host.js')]);

const ctx = new Context();
await ctx.plugin(Typert);
await ctx.plugin(AgentCommands);

class FixtureLoader extends Service {
  constructor(c) { super(c, 'loader'); }
  entries() { return []; }
}
await ctx.plugin(FixtureLoader);

// A non-idle Agent whose turn only ends when we release it. This is the shape
// that can deadlock: whenIdle() cannot settle before the unload returns.
let releaseTurn;
const turnGate = new Promise(resolveTurn => { releaseTurn = resolveTurn; });
class FixtureAgents extends Service {
  constructor(c) {
    super(c, 'agents');
    this.list = () => (withTurn ? [{ status: 'working', whenIdle: () => turnGate }] : []);
  }
}
if (withTurn) await ctx.plugin(FixtureAgents);

const host = ctx.plugin(ContextMonitorAcp, {});
await host;
assert.ok(ctx.contextMonitorAcp, 'Host published the coordinator');

// Mount-time settle, measured on its own: a swap requested during boot must not
// wait for a turn that only ends after boot.
const mountStarted = Date.now();
const mountIdle = await Promise.race([
  ctx.contextMonitorAcp.c.idle().then(() => 'idle'),
  new Promise(r => setTimeout(() => r('mount-idle-timeout'), timeoutMs)),
]);
assert.equal(mountIdle, 'idle', 'mount-time idle() did not settle');
const mountMs = Date.now() - mountStarted;

const started = Date.now();
const teardown = ctx.fiber.dispose().then(() => 'disposed');
const outcome = await Promise.race([
  teardown,
  new Promise(resolveTimer => setTimeout(() => resolveTimer('timed-out'), timeoutMs)),
]);
const elapsed = Date.now() - started;

clearInterval(keepAlive);
releaseTurn?.();

if (outcome === 'timed-out') {
  console.log(JSON.stringify({
    ok: false,
    reproduced: true,
    withTurn,
    mountMs,
    elapsedMs: elapsed,
    note: 'fiber disposal never settled; the unload is deadlocked',
  }, null, 2));
  process.exit(3);
}

console.log(JSON.stringify({ ok: true, reproduced: false, withTurn, mountMs, elapsedMs: elapsed }, null, 2));
process.exit(0);
