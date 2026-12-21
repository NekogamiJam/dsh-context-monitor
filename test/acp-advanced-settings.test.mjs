import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { parseAcpConfig, presetOf, ACP_PRESETS, NUDGE_MESSAGE_KEYS, NUDGE_MESSAGE_MAX_CHARS, makeHostConfig } = await import('../acp/config.js');
const schemastery = (await import('@deepseek-ai/schemastery')).default;
const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8');

// parseAcpConfig: the browser/Host shared schema path (validation + normalization).
test('old config without the new fields parses unchanged and carries no residual keys', () => {
  const parsed = parseAcpConfig({ enabled:false, modelContextLimit:1000, coreOverrides:{ absorb:{ enabled:true } }, prompts:{ nudge:{ normal:'x' } } });
  assert.equal(parsed.enabled, false);
  assert.equal(parsed.modelContextLimit, 1000);
  assert.deepEqual(parsed.coreOverrides, { absorb:{ enabled:true } });
  assert.deepEqual(parsed.prompts, { nudge:{ normal:'x' } });
  assert.equal(Object.hasOwn(parsed, 'nudgeGrowthIntervalTokens'), false);
  assert.equal(Object.hasOwn(parsed, 'nudgeMessages'), false);
  assert.deepEqual(Object.keys(parseAcpConfig({})), Object.keys(parseAcpConfig({ nudgeGrowthIntervalTokens:undefined, nudgeMessages:undefined })));
});

test('nudgeGrowthIntervalTokens accepts any positive safe integer and rejects the rest', () => {
  assert.equal(parseAcpConfig({ nudgeGrowthIntervalTokens:1 }).nudgeGrowthIntervalTokens, 1);
  assert.equal(parseAcpConfig({ nudgeGrowthIntervalTokens:5000 }).nudgeGrowthIntervalTokens, 5000);
  assert.equal(parseAcpConfig({ nudgeGrowthIntervalTokens:Number.MAX_SAFE_INTEGER }).nudgeGrowthIntervalTokens, Number.MAX_SAFE_INTEGER);
  for (const bad of [0, -1, 1.5, 2 ** 53, '5000', null, Infinity, NaN]) {
    assert.throws(() => parseAcpConfig({ nudgeGrowthIntervalTokens: bad }), /nudgeGrowthIntervalTokens|Invalid input|expected/i);
  }
});

test('nudgeMessages trims values and keeps both keys', () => {
  const parsed = parseAcpConfig({ nudgeMessages:{ normal:'  grow a bit\n', emergency:' compress now  ' } });
  assert.deepEqual(parsed.nudgeMessages, { normal:'grow a bit', emergency:'compress now' });
  assert.deepEqual(NUDGE_MESSAGE_KEYS, ['normal', 'emergency']);
  assert.equal(NUDGE_MESSAGE_MAX_CHARS, 2000);
});

test('nudgeMessages empty or blank equals deletion (built-in default applies)', () => {
  assert.equal(parseAcpConfig({ nudgeMessages:{ normal:'   ', emergency:'\n\t' } }).nudgeMessages, undefined);
  const parsed = parseAcpConfig({ nudgeMessages:{ normal:'  ', emergency:'keep' } });
  assert.deepEqual(parsed.nudgeMessages, { emergency:'keep' });
});

test('nudgeMessages is strict: unknown keys and non-strings are rejected', () => {
  assert.throws(() => parseAcpConfig({ nudgeMessages:{ other:'x' } }), /Unrecognized key/);
  assert.throws(() => parseAcpConfig({ nudgeMessages:{ normal:5 } }), /expected string, received number/);
  assert.throws(() => parseAcpConfig({ nudgeMessages:'text' }), /expected object, received string/);
});

test('nudgeMessages accepts single-key objects in the shared schema too', () => {
  const normalOnly = parseAcpConfig({ nudgeMessages:{ normal:'grow' } });
  assert.deepEqual(normalOnly.nudgeMessages, { normal:'grow' });
  assert.equal(Object.hasOwn(normalOnly.nudgeMessages, 'emergency'), false);
  const emergencyOnly = parseAcpConfig({ nudgeMessages:{ emergency:'now' } });
  assert.deepEqual(emergencyOnly.nudgeMessages, { emergency:'now' });
  assert.equal(Object.hasOwn(emergencyOnly.nudgeMessages, 'normal'), false);
});

test('nudgeMessages entries are capped at 2000 characters after trim', () => {
  assert.doesNotThrow(() => parseAcpConfig({ nudgeMessages:{ normal:'a'.repeat(2000) } }));
  assert.throws(() => parseAcpConfig({ nudgeMessages:{ normal:`  ${'a'.repeat(2001)}  ` } }), /2000/);
});

test('growth interval conflicts with coreOverrides.nudge growth keys are rejected', () => {
  assert.throws(() => parseAcpConfig({ nudgeGrowthIntervalTokens:100, coreOverrides:{ nudge:{ minGrowthFloor:5000 } } }), /Use nudgeGrowthIntervalTokens/);
  assert.throws(() => parseAcpConfig({ nudgeGrowthIntervalTokens:100, coreOverrides:{ nudge:{ minGrowthRatio:.5 } } }), /Use nudgeGrowthIntervalTokens/);
  // Unrelated coreOverrides keys stay allowed alongside the growth interval.
  assert.doesNotThrow(() => parseAcpConfig({ nudgeGrowthIntervalTokens:100, coreOverrides:{ nudge:{ force:'soft' } } }));
});

test('nudge messages conflict with prompts.nudge templates of the same key only', () => {
  assert.throws(() => parseAcpConfig({ nudgeMessages:{ normal:'a' }, prompts:{ nudge:{ normal:'t' } } }), /Use nudgeMessages\.normal/);
  assert.throws(() => parseAcpConfig({ nudgeMessages:{ emergency:'b' }, prompts:{ nudge:{ emergency:'t' } } }), /Use nudgeMessages\.emergency/);
  // Different keys are different concerns; blank entries mean deletion, so no conflict.
  assert.doesNotThrow(() => parseAcpConfig({ nudgeMessages:{ normal:'a' }, prompts:{ nudge:{ emergency:'t' } } }));
  assert.doesNotThrow(() => parseAcpConfig({ nudgeMessages:{ normal:'  ' }, prompts:{ nudge:{ normal:'t' } } }));
});

test('the growth interval and prompt templates are independent concerns', () => {
  assert.doesNotThrow(() => parseAcpConfig({ nudgeGrowthIntervalTokens:100, prompts:{ nudge:{ normal:'t', emergency:'u' } } }));
});

test('presets and existing advanced values survive the new fields', () => {
  const parsed = parseAcpConfig({ ...ACP_PRESETS.preserve, nudgeGrowthIntervalTokens:8000, nudgeMessages:{ normal:'hi' } });
  assert.equal(presetOf(parsed), 'preserve');
  assert.equal(parsed.nudgeGrowthIntervalTokens, 8000);
  assert.deepEqual(parsed.nudgeMessages, { normal:'hi' });
});

// makeHostConfig: the Host-side admission path (schemastery transform).
const schema = makeHostConfig(schemastery);
// Volatile leaves resolve to frozen cosmokit references; the snapshot holds the value.
const hostParse = acp => {
  const result = schema({ acp }).acp;
  return typeof result?.get === 'function' ? result.get() : result;
};

test('host config admits the new fields and mirrors parseAcpConfig normalization', () => {
  const parsed = hostParse({ nudgeGrowthIntervalTokens:5000, nudgeMessages:{ normal:'  x  ' } });
  assert.equal(parsed.nudgeGrowthIntervalTokens, 5000);
  assert.deepEqual(parsed.nudgeMessages, { normal:'x' });
  const blanked = hostParse({ nudgeMessages:{ normal:'  ' } });
  assert.equal(Object.hasOwn(blanked, 'nudgeMessages'), false);
  const plain = hostParse({});
  assert.equal(Object.hasOwn(plain, 'nudgeGrowthIntervalTokens'), false);
  assert.equal(Object.hasOwn(plain, 'nudgeMessages'), false);
  assert.equal(plain.enabled, true);
  assert.equal(plain.maxOverflowRetries, 1);
});

test('host config accepts single-key nudgeMessages (pressure-check writes normal only)', () => {
  assert.deepEqual(hostParse({ nudgeMessages:{ normal:'grow' } }).nudgeMessages, { normal:'grow' });
  assert.deepEqual(hostParse({ nudgeMessages:{ emergency:'now' } }).nudgeMessages, { emergency:'now' });
});

test('host config rejects invalid growth intervals, message shapes and caps', () => {
  for (const bad of [0, -1, 1.5, '5000', Infinity]) assert.throws(() => hostParse({ nudgeGrowthIntervalTokens:bad }), /Invalid nudgeGrowthIntervalTokens/);
  assert.throws(() => hostParse({ nudgeMessages:'text' }), /Invalid nudgeMessages/);
  assert.throws(() => hostParse({ nudgeMessages:{ other:'x' } }), /Unknown nudgeMessages key: other/);
  assert.throws(() => hostParse({ nudgeMessages:{ normal:5 } }), /Invalid nudgeMessages\.normal/);
  assert.throws(() => hostParse({ nudgeMessages:{ normal:'a'.repeat(2001) } }), /at most 2000/);
});

test('host config rejects the same conflicts as the shared schema', () => {
  assert.throws(() => hostParse({ nudgeGrowthIntervalTokens:100, coreOverrides:{ nudge:{ minGrowthFloor:5000 } } }), /Use nudgeGrowthIntervalTokens/);
  assert.throws(() => hostParse({ nudgeMessages:{ normal:'a' }, prompts:{ nudge:{ normal:'t' } } }), /Use nudgeMessages\.normal/);
  assert.throws(() => hostParse({ junk:1 }), /Unknown ACP setting: junk/);
  assert.throws(() => hostParse({ enabled:'yes' }), /must be a boolean/);
});

// client.js: the settings form must stage, validate, submit and reset the fields.
test('AcpSettings draftBase seeds the advanced fields from accepted values', () => {
  assert.match(clientSource, /nudgeGrowthIntervalTokens:current\.nudgeGrowthIntervalTokens==null\?'':String\(current\.nudgeGrowthIntervalTokens\)/);
  assert.match(clientSource, /nudgeMessagesNormalText:typeof current\.nudgeMessages\?\.normal==='string'\?current\.nudgeMessages\.normal:''/);
  assert.match(clientSource, /nudgeMessagesEmergencyText:typeof current\.nudgeMessages\?\.emergency==='string'\?current\.nudgeMessages\.emergency:''/);
});

test('AcpSettings apply validates growth, message caps and both conflicts before saving', () => {
  assert.match(clientSource, /if\(!Number\.isSafeInteger\(growth\)\|\|growth<=0\)\{setMessage\(t\('acpInvalidNumber'\)\);return\}/);
  assert.match(clientSource, /messagesNormal\.length>2000\|\|messagesEmergency\.length>2000\)\{setMessage\(t\('acpNudgeMessagesTooLong'\)\);return\}/);
  assert.match(clientSource, /\['minGrowthFloor','minGrowthRatio'\]\.some\(key=>Object\.hasOwn\(nudgeOverride,key\)\)\)\{setMessage\(t\('acpGrowthConflict'\)\);return\}/);
  assert.match(clientSource, /Object\.hasOwn\(promptsNudge,key\)\)\{setMessage\(t\('acpMessagesConflict'\)\);return\}/);
  // Submission: set when present, delete when blank (restore-default semantics).
  assert.match(clientSource, /if\(growth!==undefined\)value\.nudgeGrowthIntervalTokens=growth;else delete value\.nudgeGrowthIntervalTokens;/);
  assert.match(clientSource, /if\(Object\.keys\(nudgeMessages\)\.length\)value\.nudgeMessages=nudgeMessages;else delete value\.nudgeMessages;/);
});

test('reset defaults clears the advanced fields and preset switching leaves them alone', () => {
  assert.match(clientSource, /nudgeGrowthIntervalTokens:'',nudgeMessagesNormalText:'',nudgeMessagesEmergencyText:''/);
  const usePreset = clientSource.split('\n').find(line => line.includes('const usePreset='));
  assert.match(usePreset, /nudgeMinContextLimitPct/);
  assert.doesNotMatch(usePreset, /nudgeGrowthIntervalTokens|nudgeMessagesNormalText|nudgeMessagesEmergencyText/);
});

test('the advanced section renders growth and message controls', () => {
  assert.match(clientSource, /number\('nudgeGrowthIntervalTokens',t\('acpGrowthInterval'\),'1','1'\)/);
  assert.match(clientSource, /t\('acpNudgeMessagesNormal'\)\)\,h\('textarea',\{value:local\.nudgeMessagesNormalText,onChange:e=>setField\('nudgeMessagesNormalText',e\.target\.value\),rows:2,spellCheck:false,maxLength:2000\}\)/);
  assert.match(clientSource, /t\('acpNudgeMessagesEmergency'\)\)\,h\('textarea',\{value:local\.nudgeMessagesEmergencyText,onChange:e=>setField\('nudgeMessagesEmergencyText',e\.target\.value\),rows:2,spellCheck:false,maxLength:2000\}\)/);
  assert.match(clientSource, /t\('acpGrowthIntervalHelp'\)/);
  assert.match(clientSource, /t\('acpNudgeMessagesHelp'\)/);
});

test('both locale dictionaries carry every new settings key', () => {
  for (const key of ['acpGrowthInterval','acpGrowthIntervalHelp','acpNudgeMessagesNormal','acpNudgeMessagesEmergency','acpNudgeMessagesHelp','acpNudgeMessagesTooLong','acpGrowthConflict','acpMessagesConflict']) {
    assert.ok((clientSource.match(new RegExp(`${key}:`,'g')) ?? []).length >= 2, key);
  }
  assert.match(clientSource, /acpGrowthInterval:'普通提醒增长间隔（tokens，留空用内核默认）'/);
  assert.match(clientSource, /acpGrowthInterval:'Normal nudge growth interval \(tokens; blank = kernel default\)'/);
  assert.match(clientSource, /acpNudgeMessagesHelp:'纯文本正文，不解析 \{pct\} 等模板占位符/);
  assert.match(clientSource, /acpNudgeMessagesHelp:'Plain text; \{pct\}-style placeholders are not expanded/);
});
