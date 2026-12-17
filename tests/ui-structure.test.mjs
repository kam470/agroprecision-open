import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
test('application DOM IDs are unique and all farm and navigation references exist',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const path of ['src/farm-ui.mjs','src/app.mjs','src/library-ui.mjs','src/growth.mjs','src/navigation.mjs','src/market-ui.mjs']){
  const src=read(path);
  for(const m of src.matchAll(/(?:\$|document\.getElementById)\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),path+': missing #'+m[1]);
 }
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),'missing section '+m[1]);
});
test('farm modules are loaded by the application entry point',()=>{assert.match(read('src/app.mjs'),/import \{ initFarm, renderFarm \}/);assert.match(read('src/app.mjs'),/initFarm\(\{/);assert.match(html,/src="\.\/src\/navigation\.mjs"/);});
