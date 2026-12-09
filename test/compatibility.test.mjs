import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import semver from 'semver';
const manifest=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const range=manifest.engines.dsh;
const dshPeers=Object.keys(manifest.peerDependencies).filter(name=>name.startsWith('@deepseek-ai/dsh-'));

// v0.3.1 widens the install range to the whole published 0.2.2-* and 0.2.3-* lines.
// rc.5 stays the ONLY runtime-verified host; everything else is install-and-try,
// statically reviewed. The range still stops before any 0.2.4 line.
const RELEASED_0_2_2=['0.2.2-alpha.2','0.2.2-alpha.3','0.2.2-rc.1','0.2.2-rc.2','0.2.2-rc.3','0.2.2-rc.4','0.2.2-rc.5'];
const RELEASED_0_2_3=['0.2.3-alpha.1','0.2.3-alpha.2','0.2.3-alpha.3','0.2.3-alpha.4'];
// semver only matches a prerelease when a comparator carries the SAME
// major.minor.patch tuple, so the two released lines are spelled out separately.
const RANGE='>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0';

test('declares rc.5 as the guaranteed host and covers every released 0.2.2-* / 0.2.3-* build',()=>{
  assert.ok(semver.validRange(range));
  assert.equal(range,RANGE);
  for(const version of [...RELEASED_0_2_2,...RELEASED_0_2_3])assert.equal(semver.satisfies(version,range),true,version);
  for(const version of ['0.1.7-rc.2','0.2.1-rc.5','0.2.4-alpha.1','0.2.4','0.3.0','1.0.0'])assert.equal(semver.satisfies(version,range),false,version);
});

test('every direct DSH peer follows the same host range',()=>{
  assert.ok(dshPeers.length>=6,`expected >=6 dsh peers, got ${dshPeers.length}`);
  for(const peer of dshPeers){
    const peerRange=manifest.peerDependencies[peer];
    assert.ok(semver.validRange(peerRange),peer);
    assert.equal(peerRange,range,`${peer} must track the host range`);
    for(const version of [...RELEASED_0_2_2,...RELEASED_0_2_3])assert.equal(semver.satisfies(version,peerRange),true,`${peer}@${version}`);
    for(const version of ['0.2.1-rc.5','0.2.4-alpha.1','0.2.4','1.0.0'])assert.equal(semver.satisfies(version,peerRange),false,`${peer}@${version}`);
  }
});

test('Schemastery admits every released 0.2.2-* and 0.2.3-* dependency line',()=>{
  const range=manifest.peerDependencies['@deepseek-ai/schemastery'];
  // 0.2.2-alpha.2/3 ship ~3.18.6-alpha.x, 0.2.2-rc.* ship ~3.19.0, 0.2.3-alpha.4 ships ~3.20.0-alpha.3
  for(const version of ['3.18.6-alpha.1','3.18.6-alpha.2','3.19.0','3.20.0-alpha.1','3.20.0-alpha.3'])assert.equal(semver.satisfies(version,range),true,version);
  for(const version of ['3.18.0','3.21.0-alpha.1','3.21.0','4.0.0'])assert.equal(semver.satisfies(version,range),false,version);
});

test('lockfile root host range and peers match manifest',()=>{
  const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
  assert.equal(lock.packages[''].engines.dsh,range);
  assert.equal(lock.packages[''].version,manifest.version);
  assert.deepEqual(lock.packages[''].peerDependencies,manifest.peerDependencies);
});

test('rc.5 remains the only host claimed as runtime-verified',()=>{
  const docs=readFileSync(new URL('../docs/COMPATIBILITY.md',import.meta.url),'utf8');
  // The widened range must never be described as full runtime support.
  assert.match(docs,/0\.2\.2-rc\.5/);
  assert.match(docs,/未在任何 DSH 0\.2\.3-\* Host 实测|0\.2\.3-\* 没有.*实测/);
});
