import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const patch=readFileSync(new URL('../cordis.patch.yml',import.meta.url),'utf8');
const versionExpr="(v=>v.startsWith('0.2.3-')||v.startsWith('0.3.0-')||v==='0.4.0-alpha.1'||v==='0.4.0-alpha.2')(process.getBuiltinModule('node:module').createRequire(baseUrl)('@deepseek-ai/dsh/package.json').version)";
const chatDisabled = "!(v=>v.startsWith('0.3.0-')||v==='0.4.0-alpha.1'||v==='0.4.0-alpha.2')(process.getBuiltinModule('node:module').createRequire(baseUrl)('@deepseek-ai/dsh/package.json').version)";
const hasTool=name=>`Object.hasOwn(process.getBuiltinModule('node:module').createRequire(baseUrl)('@deepseek-ai/dsh-web-app/package.json').dependencies, '@deepseek-ai/dsh-${name}')`;
const auditedAlpha=version=>['0.4.0-alpha.1','0.4.0-alpha.2'].includes(version);
const cases=['0.2.2-rc.5','0.2.3-alpha.1','0.2.3-alpha.2','0.2.3-alpha.3','0.2.3-alpha.4','0.3.0-rc.1','0.3.0-rc.5','0.4.0-alpha.1','0.4.0-alpha.2'];
const renamedTools=version=>['0.2.3-alpha.3','0.2.3-alpha.4','0.3.0-rc.1','0.3.0-rc.5','0.4.0-alpha.1','0.4.0-alpha.2'].includes(version);
const cordisDirExpr="process.getBuiltinModule('node:path').join(process.getBuiltinModule('node:path').dirname(process.getBuiltinModule('node:module').createRequire(baseUrl).resolve('@deepseek-ai/dsh-agent-preset/package.json')), 'skills')";
const toolCordisDisabled=`!${versionExpr}`;
const ptcPluginManagerDisabled=`!${versionExpr} || !ctx.get('profileContext')`;
const ptcSkillsConfig=`${versionExpr} ? { customSkillDirs: [${cordisDirExpr}] } : undefined`;
const cordisSkillsConfig=`${versionExpr} ? { excludedSkills: ['official-plugins', 'personalized-pages'] } : undefined`;

function evaluate(expression,baseUrl,ctx={get:()=>undefined}) {
  return new Function('process','baseUrl','ctx',`return (${expression})`)(process,baseUrl,ctx);
}
function fixture(version) {
  const root=mkdtempSync(join(tmpdir(),'dcm-dsh-alpha-preview-'));
  const dsh=join(root,'node_modules','@deepseek-ai','dsh');
  const preset=join(root,'node_modules','@deepseek-ai','dsh-agent-preset');
  const web=join(root,'node_modules','@deepseek-ai','dsh-web-app');
  mkdirSync(dsh,{recursive:true});mkdirSync(preset,{recursive:true});mkdirSync(web,{recursive:true});
  const tools=renamedTools(version)?['tool-document','tool-registry-ptc']:['tool-office','tool-executor-ptc'];
  tools.push(...(auditedAlpha(version)?['progress-updates']:['workflow-ptc','tool-workflow']));
  const dependencies=Object.fromEntries(tools.map(tool=>[`@deepseek-ai/dsh-${tool}`,version]));
  writeFileSync(join(web,'package.json'),JSON.stringify({name:'@deepseek-ai/dsh-web-app',exports:{'./package.json':'./package.json'},dependencies}));
  writeFileSync(join(dsh,'package.json'),JSON.stringify({name:'@deepseek-ai/dsh',version,exports:{'./package.json':'./package.json'}}));
  writeFileSync(join(preset,'package.json'),JSON.stringify({name:'@deepseek-ai/dsh-agent-preset',exports:{'./package.json':'./package.json'}}));
  return {root,baseUrl:join(root,'loader.mjs')};
}

test('modern host preset gates include the audited alphas without changing the prior composition branches',()=>{
  assert.ok(patch.includes(`disabled: !!js "${toolCordisDisabled}"`));
  assert.ok(patch.includes(`disabled: !!js "${ptcPluginManagerDisabled}"`));
  assert.ok(patch.includes(`config: !!js "${ptcSkillsConfig}"`));
  assert.ok(patch.includes(`config: !!js "${cordisSkillsConfig}"`));
  assert.ok(patch.includes(`disabled: !!js "${chatDisabled}"`));
  for(const version of cases){
    const f=fixture(version);
    try {
      const target=auditedAlpha(version);
      const modern=version.startsWith('0.2.3-')||version.startsWith('0.3.0-')||target;
      for(const tool of ['tool-document','tool-registry-ptc']){
        const has=hasTool(tool);
        assert.ok(patch.includes(`disabled: !!js "${has}"`));
        assert.ok(patch.includes(`disabled: !!js "!${has}"`));
        assert.equal(evaluate(has,f.baseUrl),renamedTools(version),`${version}: selects ${tool} only when shipped`);
      }
      for(const [tool,count,present] of [['progress-updates',3,target],['workflow-ptc',2,!target],['tool-workflow',2,!target]]){
        const disabled=`!${hasTool(tool)}`;
        assert.equal(patch.split(`disabled: !!js "${disabled}"`).length-1,count);
        assert.equal(evaluate(disabled,f.baseUrl),!present,`${version}: ${tool}`);
      }
      assert.equal(evaluate(chatDisabled,f.baseUrl),!target&&!version.startsWith('0.3.0-'),`${version}: chat preset`);
      assert.equal(evaluate(toolCordisDisabled,f.baseUrl),!modern,`${version}: Cordis tool visibility`);
      assert.equal(evaluate(ptcPluginManagerDisabled,f.baseUrl,{get:key=>key==='profileContext'}),!modern,`${version}: PTC plugin manager with profile`);
      assert.equal(evaluate(ptcPluginManagerDisabled,f.baseUrl),true,`${version}: PTC plugin manager without profile`);
      assert.deepEqual(evaluate(ptcSkillsConfig,f.baseUrl),modern?{customSkillDirs:[join(f.root,'node_modules','@deepseek-ai','dsh-agent-preset','skills')]}:undefined,`${version}: PTC skills config`);
      assert.deepEqual(evaluate(cordisSkillsConfig,f.baseUrl),modern?{excludedSkills:['official-plugins','personalized-pages']}:undefined,`${version}: Cordis skill exclusions`);
    } finally {rmSync(f.root,{recursive:true,force:true});}
  }
  for(const version of ['0.4.0-alpha.3','0.4.0-rc.1','0.4.0']){
    const f=fixture(version);
    try {
      assert.equal(evaluate(chatDisabled,f.baseUrl),true,`${version}: chat remains fenced`);
      assert.equal(evaluate(toolCordisDisabled,f.baseUrl),true,`${version}: not a reviewed preset branch`);
      assert.equal(evaluate(ptcSkillsConfig,f.baseUrl),undefined);
      assert.equal(evaluate(cordisSkillsConfig,f.baseUrl),undefined);
    } finally {rmSync(f.root,{recursive:true,force:true});}
  }
});
