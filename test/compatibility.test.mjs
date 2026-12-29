import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import semver from 'semver';
const manifest=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const range=manifest.engines.dsh;
const peers=Object.entries(manifest.peerDependencies).filter(([name])=>name.startsWith('@deepseek-ai/dsh-'));
const released=[
  '0.3.0-alpha.1','0.3.0-rc.1','0.3.0-rc.2','0.3.0-rc.3','0.3.0-rc.4','0.3.0-rc.5',
  '0.4.0-alpha.1','0.4.0-alpha.2','0.4.0-alpha.3','0.4.0-rc.1','0.4.0-rc.2','0.4.1-alpha.1',
];
const stable=['0.3.0','0.3.1','0.4.0','0.4.1','0.4.99'];
const outside=['0.2.2-rc.5','0.2.3-alpha.4','0.2.99','0.5.0-0','0.5.0-alpha.1','0.5.0','1.0.0'];

test('uses the exact DSH fence with the host’s prerelease matching semantics',()=>{
  assert.equal(range,'>=0.3.0-0 <0.5.0-0');
  const accepts=version=>semver.satisfies(version,range,{includePrerelease:true});
  for(const v of [...released,...stable,'0.3.0-0','0.3.1-alpha.1','0.4.42-beta.2'])assert.equal(accepts(v),true,v);
  for(const v of outside)assert.equal(accepts(v),false,v);
  assert.equal(semver.satisfies('0.4.1-alpha.1',range),false,'ordinary npm peer matching is not DSH admission');
});

test('all actual DSH peer packages accept the published prereleases under ordinary npm matching',()=>{
  assert.equal(peers.length,7);
  for(const [name,peerRange] of peers){
    for(const v of [...released,...stable])assert.equal(semver.satisfies(v,peerRange),true,`${name}@${v}`);
    for(const v of outside)assert.equal(semver.satisfies(v,peerRange),false,`${name}@${v}`);
  }
});

test('Schemastery covers the reviewed 3.20.x and 3.21.x host ABIs without the retired 3.18/3.19 lines',()=>{
  const schema=manifest.peerDependencies['@deepseek-ai/schemastery'];
  for(const v of ['3.20.0-alpha.4','3.20.0','3.20.1','3.20.2-alpha.3','3.20.2-alpha.4','3.20.2','3.21.0','3.21.1-alpha.1','3.21.1'])assert.equal(semver.satisfies(v,schema),true,v);
  for(const v of ['3.18.6-alpha.2','3.19.0','3.22.0-alpha.1','3.22.0','4.0.0'])assert.equal(semver.satisfies(v,schema),false,v);
});

test('lockfile root host range and peers match manifest',()=>{
  const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
  assert.equal(lock.packages[''].engines.dsh,range);
  assert.equal(lock.packages[''].version,manifest.version);
  assert.deepEqual(lock.packages[''].peerDependencies,manifest.peerDependencies);
});
