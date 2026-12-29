import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const patch=readFileSync(new URL('../cordis.patch.yml',import.meta.url),'utf8');
const presets=Object.fromEntries(patch.split(/(?=^- id: preset-)/m).slice(1).map(section=>[/^- id: preset-(\w+)/.exec(section)[1],section]));
function disabled(preset,id,dependencies,profileContext=true) {
  const line=presets[preset].match(new RegExp(`^ +\\- id: ${id}\\n +name: [^\\n]+\\n +disabled: !!js "([^"\\n]+)"`,'m'));
  assert.ok(line,`${preset}/${id} has an explicit capability gate`);
  const process={getBuiltinModule(spec){
    assert.equal(spec,'node:module');
    return {createRequire:()=>name=>{
      assert.equal(name,'@deepseek-ai/dsh-web-app/package.json');
      return {dependencies:Object.fromEntries(dependencies.map(name=>[`@deepseek-ai/dsh-${name}`,true]))};
    }};
  }};
  return new Function('process','baseUrl','ctx',`return (${line[1]})`)(process,'file:///fixture/',{get:k=>k==='profileContext'&&profileContext});
}

test('retires pre-0.3 gates without reintroducing exact host-version checks',()=>{
  assert.doesNotMatch(patch,/dsh\/package\.json|tool-office|tool-executor-ptc|applyPatch:/);
  assert.doesNotMatch(presets.chat.split('  config:')[0],/disabled:/);
  assert.match(presets.ptc,/customSkillDirs:/);
  assert.match(presets.cordis,/excludedSkills:/);
  assert.doesNotMatch(presets.ptc,/- id: (?:tool-workflow|workflow-ptc)\b/);
});

test('keeps the actual in-range Workflow / progress and chat capability differences',()=>{
  for(const name of ['standard','ptc','cordis']){
    assert.equal(disabled(name,'progress-updates',[]),true);
    assert.equal(disabled(name,'progress-updates',['progress-updates']),false);
  }
  for(const name of ['standard','cordis'])for(const tool of ['workflow-ptc','tool-workflow']){
    assert.equal(disabled(name,tool,[tool]),false);
    assert.equal(disabled(name,tool,[]),true);
  }
  for(const [row,dep] of [['tool-registry-native','tool-registry-native'],['optional-working-directory-context','working-directory-context']]){
    assert.equal(disabled('chat',row,[]),true);
    assert.equal(disabled('chat',row,[dep]),false);
  }
  assert.match(presets.chat,/allow: \[web_search, web_fetch, compress, decompress, search_context, acp_status\]/);
});

test('preserves default-era visibility and gates the newer tools by the bundled capabilities',()=>{
  assert.match(presets.ptc,/order: 1/);
  assert.match(presets.standard,/order: 3\n    availability: legacy/);
  assert.match(presets.minimal,/order: 4\n    availability: hidden/);
  for(const name of ['standard','ptc']){
    assert.equal(disabled(name,'tool-cua',[]),true);
    assert.equal(disabled(name,'tool-cua',['tool-cua']),false);
  }
  assert.equal(disabled('ptc','tool-cordis',[]),true);
  assert.equal(disabled('ptc','tool-cordis',['tool-cua']),false);
  assert.equal(disabled('ptc','tool-plugin-market',[]),true);
  assert.equal(disabled('ptc','tool-plugin-market',['tool-cua'],false),true);
  assert.equal(disabled('ptc','tool-plugin-market',['tool-cua']),false);
});
