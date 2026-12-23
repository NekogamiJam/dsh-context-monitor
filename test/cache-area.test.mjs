import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usageSample} from '../model.js';
const source=readFileSync(new URL('../client.js',import.meta.url),'utf8');
const helpers=source.slice(source.indexOf('const cacheReadOf ='),source.indexOf('/* dcm-trend-view:start'));
const {cacheReadOf,cacheShareOf,windowCacheShare}=new Function(helpers+'return {cacheReadOf,cacheShareOf,windowCacheShare};')();
const a=source.indexOf('const cachedArea = () => {');
const b=source.indexOf('const marks=',a);
const area=samples=>new Function('samples','x','y','valid','cacheReadOf',source.slice(a,b)+'return cachedArea();')(samples,i=>i*10,v=>100-v,n=>typeof n==='number'&&Number.isFinite(n)&&n>=0,cacheReadOf);
const point=(read,model='m')=>({read,provider:'p',model});
test('cache area closes at baseline and spans valid samples',()=>{
 assert.equal(area([point(20),point(30)]),'M0,100 L0,80 L10,70 L10,100 Z');
});
test('missing cache reads are plotted at the baseline without leaving a gap',()=>{
 assert.equal(area([point(10),point(null),point(20)]),'M0,100 L0,90 L10,100 L20,80 L20,100 Z');
 assert.equal(area([point(undefined)]),'M0,100 L0,100 L0,100 Z');
});
test('window share includes all input, even on requests with zero or unreported cache reads',()=>{
 const cached=usageSample({inputTokens:10,cacheReadTokens:90});
 const explicitZero=usageSample({inputTokens:30,cacheReadTokens:0,cacheWriteTokens:20});
 const missing=usageSample({inputTokens:180,cacheWriteTokens:20});
 assert.equal(windowCacheShare([cached,explicitZero,missing]),90/350); // not (.9 + 0 + 0) / 3
 assert.equal(windowCacheShare([explicitZero,missing]),0);
 assert.equal(cacheReadOf(missing),0);
 assert.equal(cacheShareOf(missing),0);
 assert.equal(cacheShareOf(explicitZero),0);
 assert.equal(cacheShareOf(cached),.9);
});
test('an empty window is unavailable, but a recorded request with zero input displays zero',()=>{
 const zero=usageSample({inputTokens:0});
 assert.equal(windowCacheShare([]),null);
 assert.equal(windowCacheShare([zero]),0);
 assert.equal(cacheShareOf(zero),0);
});
test('route changes split filled polygons and zero remains valid',()=>{
 assert.equal((area([point(10),point(20,'other')]).match(/Z/g)||[]).length,2);
 assert.equal(area([point(0)]),'M0,100 L0,100 L0,100 Z');
});
test('cache fill has no outline and renders beneath unchanged total-input stroke',()=>{
 assert.match(source,/\.dcm-cached\{stroke:none;fill:var\(--dsw-alias-state-business-primary\);fill-opacity:\.22\}/);
 assert.match(source,/\.dcm-dot\.cache\{background:var\(--dsw-alias-state-business-primary\);opacity:\.22\}/);
 assert.match(source,/\.dcm-input\{stroke:var\(--dsw-alias-state-business-primary\);fill:none;stroke-width:2\}/);
 const cache=source.indexOf("if(!ratio)children.push(h('path',{key:'cache'");
 const input=source.indexOf("children.push(h('path',{key:'input'");
 assert.ok(cache>0&&cache<input);
});
