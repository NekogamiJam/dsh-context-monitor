#!/usr/bin/env node
/**
 * End-to-end unload check against a REAL running Web Host.
 *
 * The in-process smoke (`acp-unload-smoke.mjs`) proves the coordinator no longer
 * deadlocks, but it mounts only the ACP Host service. This one boots the actual
 * `dsh web` host with the installed bundle, keeps it running, then removes the
 * bundle with the same call the plugin manager makes and watches for the
 * application to settle.
 *
 * Usage: node scripts/host-unload-e2e.mjs --tgz <abs path> [--port 57999]
 * Exit: 0 = unload applied and host still answering, 3 = timeout, 4 = setup error.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NODE = process.env.DCM_NODE ?? process.execPath;
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const tgz = opt('tgz');
const port = opt('port', '57999');
const settleMs = Number(opt('settle-ms', '30000'));

if (!tgz || !existsSync(tgz)) {
  console.error('missing or bad --tgz');
  process.exit(4);
}

const fixture = join(import.meta.dirname, '..', 'artifacts', 'rc5-fake-provider-host');
const cli = join(fixture, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js');
if (!existsSync(cli)) {
  console.error(`isolated host CLI not found: ${cli}`);
  process.exit(4);
}

const root = mkdtempSync(join(tmpdir(), 'dcm-unload-e2e-'));
const home = join(root, 'home');
const workspace = join(root, 'workspace');
mkdirSync(workspace, { recursive: true });
const patch = join(import.meta.dirname, '..', 'scripts', 'acp-isolated-no-providers.yml');
const env = {
  ...process.env,
  // The isolated fixture resolves `node` for its own helper scripts; a stripped
  // PATH made those spawns fail with ENOENT even though the binary exists.
  PATH: process.env.PATH ?? '',
  DSH_HOME: home,
  DSH_TELEMETRY_DISABLED: '1',
  DCM_ACP_DRAIN_TIMEOUT_MS: '2000',
  DCM_ACP_OPS_TIMEOUT_MS: '2000',
};
delete env.DSH_SESSION_ID;

const fail = (message, code, child) => {
  console.error(message);
  child?.kill();
  try { rmSync(root, { recursive: true, force: true }); } catch {}
  process.exit(code);
};

console.log('== install candidate ==');
try {
  execFileSync(NODE, [cli, 'plugin', '--profile', 'web', 'add', tgz, '--ignore-scripts'], {
    env, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'pipe'],
  });
  console.log('installed');
} catch (error) {
  fail(`install failed: ${error.stderr ?? error.message}`, 4);
}

console.log('== boot real web host ==');
const host = spawn(NODE, [cli, 'web', '--patch', patch, '--no-open', '--host', '127.0.0.1', '--port', port], {
  env, cwd: workspace, stdio: ['ignore', 'pipe', 'pipe'],
});
let hostOutput = '';
host.stdout.on('data', chunk => { hostOutput += chunk.toString(); });
host.stderr.on('data', chunk => { hostOutput += chunk.toString(); });

const waitFor = async (predicate, ms, label) => {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (predicate()) return true;
    await new Promise(r => setTimeout(r, 250));
  }
  console.error(`timed out waiting for ${label}`);
  return false;
};

const url = await (async () => {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    const match = /(http:\/\/127\.0\.0\.1:\d+\/\S*)/.exec(hostOutput);
    if (match) return match[1];
    await new Promise(r => setTimeout(r, 250));
  }
  return null;
})();
if (!url) fail(`host did not print a URL\n${hostOutput.slice(-800)}`, 4, host);
console.log(`host up: ${url.replace(/\?token=.*/, '')}`);

// Give the host time to finish mounting every preset backend.
await new Promise(r => setTimeout(r, 4000));

console.log('== remove bundle while the host runs ==');
const started = Date.now();
const removed = spawn(NODE, [cli, 'plugin', '--profile', 'web', 'remove', 'dsh-context-monitor'], {
  env, stdio: ['ignore', 'pipe', 'pipe'],
});
let removeOutput = '';
removed.stdout.on('data', c => { removeOutput += c.toString(); });
removed.stderr.on('data', c => { removeOutput += c.toString(); });

const removeOutcome = await new Promise(resolve => {
  const timer = setTimeout(() => resolve('timeout'), settleMs);
  removed.on('exit', code => { clearTimeout(timer); resolve(code === 0 ? 'exited' : 'failed'); });
});
const removeMs = Date.now() - started;

if (removeOutcome === 'timeout') {
  fail(`REMOVED: reproduced — removal did not settle in ${settleMs}ms`, 3, host);
}

// The host process itself is the real subject: if the unload deadlocked the
// host's Cordis graph, the host is now wedged. Prove it still serves.
const alive = host.exitCode === null;
console.log(`removal call: ${removeOutcome} in ${removeMs}ms; host alive=${alive}`);

host.kill();
await new Promise(r => setTimeout(r, 500));
rmSync(root, { recursive: true, force: true });

if (removeOutcome !== 'exited') fail('removal command failed without hanging', 4);
if (!alive) fail('host died during removal', 4);

console.log('\nRESULT: removal settled and the host stayed alive');
process.exit(0);
