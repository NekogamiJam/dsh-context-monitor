import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import semver from 'semver';
const manifest=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const range=manifest.engines.dsh;
const dshPeers=Object.keys(manifest.peerDependencies).filter(name=>name.startsWith('@deepseek-ai/dsh-'));

// The install range covers every published build of the 0.2.2-*, 0.2.3-* and
// 0.3.0-* prerelease lines. rc.5 stays the ONLY runtime-verified host;
// everything else is install-and-try, statically reviewed. Each segment still
// stops before the next line (0.2.4, 0.3.1).
const RELEASED_0_2_2=['0.2.2-alpha.2','0.2.2-alpha.3','0.2.2-rc.1','0.2.2-rc.2','0.2.2-rc.3','0.2.2-rc.4','0.2.2-rc.5'];
const RELEASED_0_2_3=['0.2.3-alpha.1','0.2.3-alpha.2','0.2.3-alpha.3','0.2.3-alpha.4'];
const RELEASED_0_3_0=['0.3.0-alpha.1','0.3.0-rc.1'];
// semver only matches a prerelease when a comparator carries the SAME
// major.minor.patch tuple, so every released line is spelled out separately.
const RANGE='>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0 || >=0.3.0-0 <0.3.1-0';

test('declares rc.5 as the guaranteed host and covers every released 0.2.2-* / 0.2.3-* / 0.3.0-* build',()=>{
  assert.ok(semver.validRange(range));
  assert.equal(range,RANGE);
  for(const version of [...RELEASED_0_2_2,...RELEASED_0_2_3,...RELEASED_0_3_0])assert.equal(semver.satisfies(version,range),true,version);
  for(const version of ['0.1.7-rc.2','0.2.1-rc.5','0.2.4-alpha.1','0.2.4','0.3.1-alpha.1','0.3.1','1.0.0'])assert.equal(semver.satisfies(version,range),false,version);
});

test('every direct DSH peer follows the same host range',()=>{
  assert.ok(dshPeers.length>=6,`expected >=6 dsh peers, got ${dshPeers.length}`);
  for(const peer of dshPeers){
    const peerRange=manifest.peerDependencies[peer];
    assert.ok(semver.validRange(peerRange),peer);
    assert.equal(peerRange,range,`${peer} must track the host range`);
    for(const version of [...RELEASED_0_2_2,...RELEASED_0_2_3,...RELEASED_0_3_0])assert.equal(semver.satisfies(version,peerRange),true,`${peer}@${version}`);
    for(const version of ['0.2.1-rc.5','0.2.4-alpha.1','0.2.4','0.3.1-alpha.1','1.0.0'])assert.equal(semver.satisfies(version,peerRange),false,`${peer}@${version}`);
  }
});

test('Schemastery admits every released dependency line including the 0.3.0-* line',()=>{
  const range=manifest.peerDependencies['@deepseek-ai/schemastery'];
  // 0.2.2-alpha.2/3 ship ~3.18.6-alpha.x, 0.2.2-rc.* ship ~3.19.0, 0.2.3-alpha.4
  // ships ~3.20.0-alpha.3, and 0.3.0-rc.1 resolved @deepseek-ai/schemastery 3.20.0.
  for(const version of ['3.18.6-alpha.1','3.18.6-alpha.2','3.19.0','3.20.0-alpha.1','3.20.0-alpha.3','3.20.0'])assert.equal(semver.satisfies(version,range),true,version);
  for(const version of ['3.18.0','3.21.0-alpha.1','3.21.0','4.0.0'])assert.equal(semver.satisfies(version,range),false,version);
});

test('lockfile root host range and peers match manifest',()=>{
  const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
  assert.equal(lock.packages[''].engines.dsh,range);
  assert.equal(lock.packages[''].version,manifest.version);
  assert.deepEqual(lock.packages[''].peerDependencies,manifest.peerDependencies);
});

test('composition version gates treat the 0.2.3-* and 0.3.0-* lines alike',()=>{
  // The alpha-line adaptation rows (tool-cordis, ptc customSkillDirs, ptc
  // plugin-manager tools) must fire on BOTH modern prerelease lines: the
  // 0.3.0-line preset files are shape-identical to 0.2.3-alpha.4. A bare
  // startsWith('0.2.3-') without its 0.3.0- companion silently applies the
  // rc.5 branch on 0.3.0 hosts.
  // Every version gate line must treat BOTH modern prerelease lines alike:
  // each line carrying startsWith('0.2.3-') also carries startsWith('0.3.0-').
  // Standalone startsWith('0.3.0-') lines (preset-chat, preset orders) have no
  // old-line equivalent by design.
  const patch=readFileSync(new URL('../cordis.patch.yml',import.meta.url),'utf8');
  const lines=patch.split('\n');
  const oldLines=lines.filter(line=>line.includes("startsWith('0.2.3-')"));
  assert.ok(oldLines.length>=4,`expected >=4 old-line gate lines, got ${oldLines.length}`);
  for(const line of oldLines)assert.ok(line.includes("startsWith('0.3.0-')"),`old-line gate without 0.3.0- companion: ${line.trim().slice(0,120)}`);
});

test('rc.5 remains the only desktop-verified host; rc.1 claims are fixture-scoped',()=>{
  const docs=readFileSync(new URL('../docs/COMPATIBILITY.md',import.meta.url),'utf8');
  // The widened range must never be described as full runtime support.
  assert.match(docs,/0\.2\.2-rc\.5/);
  assert.match(docs,/未在任何 DSH 0\.2\.3-\* Host 实测|0\.2\.3-\* 没有.*实测/);
  // 0.3.0-rc.1 evidence comes from the isolated fake-provider fixture only.
  assert.match(docs,/0\.3\.0-rc\.1[^\n]*冒烟/);
  assert.match(docs,/未在任何 DSH 0\.3\.0-\* Desktop 实测|桌面实机[^。\n]*仍只在 0\.2\.2-rc\.5/);
});
