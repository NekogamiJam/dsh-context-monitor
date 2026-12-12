#!/usr/bin/env node
// Read-only probe: boot the isolated fixture host and dump preset compositions.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';

const fixture=resolve(process.env.DCM_SMOKE_FIXTURE??'artifacts/rc5-fake-provider-host');
const caseId=process.env.DCM_SMOKE_CASE??'';
const testRun=caseId?join(fixture,'cases',caseId):fixture;
const home=join(testRun,'home');
if(resolve(process.env.DSH_HOME??'')!==home) throw new Error('DSH_HOME must point at the fixture case home');
const load=file=>import(pathToFileURL(file).href);
const dsh=join(fixture,'node_modules','@deepseek-ai','dsh','lib');
const req=createRequire(join(dsh,'bin.js'));
const {loadLayeredEnv}=await load(req.resolve('@deepseek-ai/dsh-app-boot'));
const {runProfile}=await load(join(dsh,'profile-boot.js'));
const noProviders=resolve('scripts/acp-isolated-no-providers.yml');
const {ctx}=await runProfile({environment:loadLayeredEnv('dsh'),profile:'web',patchFiles:[noProviders],args:['--host','127.0.0.1','--no-open','--port','0']});
try {
  const acp=ctx.get('contextMonitorAcp');
  await acp.c.idle();
  console.log('status',JSON.stringify(acp.status()));
  for(const row of ctx.agentPresets.inspectCompositions()){
    console.log('preset',row.id,'rows=',JSON.stringify(row.modules.map(x=>x.moduleName)),'leaked=',JSON.stringify(row.leakedServices));
  }
  const form=()=>ctx.settings.describe().find(r=>r.ns==='context-monitor-acp');
  console.log('form present:',Boolean(form()));
  // inspectCompositions lists composed presets; `chat` (0.3.0-line only) may
  // compose lazily. Force one chat session and read its backend attribution.
  let composedIds=ctx.agentPresets.inspectCompositions().map(r=>r.id);
  console.log('composed ids:',JSON.stringify(composedIds));
  try {
    const workspace=join(testRun,'workspace');mkdirSync(workspace,{recursive:true});
    const {sessionId}=await ctx.sessionController.create({cwd:workspace,agentPreset:'chat'});
    const agent=ctx.agents.get(sessionId);
    console.log('chat session',sessionId,'agent:',Boolean(agent));
    for(const row of ctx.agentPresets.inspectCompositions()){
      if(row.id==='chat')console.log('chat rows=',JSON.stringify(row.modules.map(x=>x.moduleName)),'leaked=',JSON.stringify(row.leakedServices));
    }
    const status=await ctx.typertGateway.invoke({namespace:'contextMonitorAcp',method:'sessionStatus',args:{sessionId},peer:ctx.connection.browserPeer});
    console.log('chat sessionStatus',JSON.stringify(status));
  } catch(err){ console.log('chat session failed:',err.message); }
} finally { process.exit(0); }
