#!/usr/bin/env node
/**
 * Reproduce the remove_bundle hang inside an ISOLATED host.
 *
 * The hang never reproduced in unit tests because the real unload runs through
 * the Host's Cordis composition, not through our own dispose(). This script
 * mounts a real host, installs the candidate bundle into a throwaway profile,
 * then removes it the same way the plugin manager does, under a hard timeout so
 * a deadlock is reported instead of hanging the shell.
 *
 * Usage:
 *   node scripts/unload-repro.mjs --tgz <path> [--timeout-ms 60000]
 *
 * Exit codes: 0 = unload completed, 3 = unload timed out (reproduced), 4 = setup error.
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const tgz = arg('tgz');
const timeoutMs = Number(arg('timeout-ms', '60000'));
if (!tgz) {
  console.error('missing --tgz <path to candidate package>');
  process.exit(4);
}
if (!existsSync(tgz)) {
  console.error(`candidate not found: ${tgz}`);
  process.exit(4);
}

const fixture = join(import.meta.dirname, '..', 'artifacts', 'rc5-fake-provider-host');
const cli = join(fixture, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js');
if (!existsSync(cli)) {
  console.error(`isolated host CLI not found: ${cli}`);
  process.exit(4);
}

const root = mkdtempSync(join(tmpdir(), 'dcm-unload-'));
const home = join(root, 'home');
const env = { ...process.env, DSH_HOME: home, DSH_TELEMETRY_DISABLED: '1' };
delete env.DSH_SESSION_ID;

function run(label, argv, opts = {}) {
  const started = Date.now();
  console.log(`\n== ${label} ==`);
  try {
    const out = execFileSync(process.execPath, argv, {
      env,
      encoding: 'utf8',
      timeout: opts.timeoutMs ?? 180000,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    console.log(`ok (${Date.now() - started}ms)`);
    return { ok: true, out };
  } catch (error) {
    const ms = Date.now() - started;
    const killed = error.killed || error.signal === 'SIGTERM';
    console.log(`${killed ? 'TIMED OUT' : 'failed'} (${ms}ms) exit=${error.status}`);
    const detail = `${error.stdout ?? ''}\n${error.stderr ?? ''}`.trim();
    if (detail) console.log(detail.split('\n').slice(-12).join('\n'));
    return { ok: false, killed, detail, ms };
  }
}

// 1) install the candidate into a throwaway web profile
const add = run('install candidate bundle', [cli, 'plugin', '--profile', 'web', 'add', tgz, '--ignore-scripts']);
if (!add.ok) {
  console.error('\nSETUP FAILED: could not install the candidate');
  rmSync(root, { recursive: true, force: true });
  process.exit(4);
}

// 2) remove it exactly the way the plugin manager does
const removed = run('remove bundle (the hang under test)', [cli, 'plugin', '--profile', 'web', 'remove', 'dsh-context-monitor'], {
  timeoutMs,
});

rmSync(root, { recursive: true, force: true });

if (removed.killed) {
  console.log(`\nRESULT: reproduced — removal did not finish within ${timeoutMs}ms`);
  process.exit(3);
}
if (!removed.ok) {
  console.log('\nRESULT: removal failed without hanging (different bug)');
  process.exit(4);
}
console.log('\nRESULT: removal completed');
process.exit(0);
