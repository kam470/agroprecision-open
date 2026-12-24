// Chromium interaction smoke test using a fresh local storage origin.
// External image requests are blocked to keep navigation tests deterministic;
// local photo binaries are tested when the asset-preparation workflow succeeded.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8765/';
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:850}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.goto(url+'#genetics');
 await page.locator('#genetic-cards .genetic-card').first().waitFor();
 assert.equal(await page.locator('#genetic-cards .genetic-card').count(),9);
 assert.equal(await page.locator('[data-genetic-kind=all]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('main > section:visible').count(),1);
 if(existsSync('assets/breeds/sussex.webp')){
   const photo=page.locator('[data-genetic-id=sussex] img');
   await photo.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const x=document.querySelector('[data-genetic-id=sussex] img');return x&&x.complete&&x.naturalWidth>0;});
 }
 await page.locator('[data-genetic-kind=breed]').click();assert.equal(await page.locator('.genetic-card').count(),5);
 await page.locator('#genetic-search').fill('sussex');assert.equal(await page.locator('.genetic-card').count(),1);
 await page.locator('#genetic-search').fill('zzzzzz');assert.equal(await page.locator('.catalog-empty').count(),1);
 await page.locator('#genetic-reset').click();assert.equal(await page.locator('.genetic-card').count(),9);
 await page.locator('#genetic-purpose').selectOption('Huevos');assert.equal(await page.locator('.genetic-card').count(),1);
 await page.locator('#genetic-reset').click();
 await page.locator('#sidebar a[href="#lots"]').click();
 await page.locator('#setup [name=name]').fill('Lote QA sintético');
 await page.locator('#setup [name=initialBirds]').fill('10');
 await page.locator('#setup [name=initialAge]').fill('7');
 await page.locator('#setup [name=initialWeightG]').fill('200');
 await page.locator('#setup button').click();
 await page.locator('#sidebar a[href="#genetics"]').click();
 await page.locator('#genetic-search').fill('sussex');
 page.once('dialog',d=>d.accept());
 await page.locator('[data-genetic-id=sussex] .assign-genetic').click();
 assert.equal(await page.locator('#genetic-select').inputValue(),'sussex');
 assert.equal(await page.locator('[data-genetic-id=sussex] .assign-genetic').isDisabled(),true);
 await page.reload();await page.locator('#genetic-cards .genetic-card').first().waitFor();assert.equal(await page.locator('#genetic-select').inputValue(),'sussex');
 await page.locator('#load-photos').click();assert.equal(await page.locator('#genetic-cards img').count(),0);await page.locator('#load-photos').click();
 await page.locator('#sidebar a[href="#uniformity"]').click();
 await page.locator('#weighing-form [name=age]').fill('7');await page.locator('#weighing-form [name=weights]').fill('180\n200\n220');
 await page.locator('#weighing-save').click();assert.match(await page.locator('#uniformity-metrics').innerText(),/100\s*%/);
 await page.reload();await page.locator('#weighing-history tr').first().waitFor();assert.equal(await page.locator('#weighing-history tr').count(),1);
 await page.locator('#weighing-history button').filter({hasText:'Editar'}).click();await page.locator('#weighing-form [name=weights]').fill('190;210');await page.locator('#weighing-save').click();assert.equal(await page.locator('#weighing-history tr').count(),1);
 for(const target of ['dashboard','growth','uniformity','daily-section','environment','nutrition','health','biosecurity','housing','economics','market','history-section','genetics']){
  await page.locator('#sidebar a[href="#'+target+'"]').click();await page.waitForFunction(t=>document.body.dataset.page===t,target);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Desktop overflow: '+target);
 }
 mkdirSync('qa-output',{recursive:true});
 await page.screenshot({path:'qa-output/genetics-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:540});
 await page.waitForFunction(()=>matchMedia('(max-width:900px)').matches&&document.querySelector('#menu-toggle').getAttribute('aria-expanded')==='false');
 await page.locator('#menu-toggle').click();assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'true');
 await page.waitForFunction(()=>{const s=document.querySelector('#sidebar');return s.clientHeight>0&&s.getBoundingClientRect().bottom<=innerHeight+2;});
 const sidebar=await page.locator('#sidebar').evaluate(el=>({height:el.clientHeight,content:el.scrollHeight,overflow:getComputedStyle(el).overflowY}));
 assert.equal(sidebar.overflow,'auto');
 assert.ok(sidebar.content>sidebar.height,'Short viewport sidebar should scroll: '+JSON.stringify(sidebar));
 await page.locator('#sidebar').evaluate(el=>el.scrollTop=el.scrollHeight);
 assert.ok(await page.locator('#sidebar').evaluate(el=>el.scrollTop>0),'Sidebar scroll position must change');
 await page.locator('#sidebar a[href="#market"]').click();await page.waitForFunction(()=>document.body.dataset.page==='market');
 assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'false');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile market overflow');
 await page.locator('#menu-toggle').click();await page.locator('#sidebar a[href="#genetics"]').click();await page.waitForFunction(()=>document.body.dataset.page==='genetics');
 const overflow=await page.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&getComputedStyle(el).visibility!=='hidden';}).slice(0,20).map(el=>({tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'svg',right:el.getBoundingClientRect().right,width:el.getBoundingClientRect().width}))}));
 assert.ok(overflow.width<=overflow.viewport+2,'Mobile genetics overflow: '+JSON.stringify(overflow));
 await page.screenshot({path:'qa-output/genetics-mobile.png',fullPage:true});
 await page.locator('#menu-toggle').click();await page.locator('#sidebar a[href="#uniformity"]').click();await page.waitForFunction(()=>document.body.dataset.page==='uniformity');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile uniformity overflow');
 await page.screenshot({path:'qa-output/uniformity-mobile.png',fullPage:true});
 assert.deepEqual(errors,[],'Unexpected browser JavaScript errors');
 console.log('Browser smoke passed: all routes, catalog filters, assignment, persistence, local photo toggle, mobile menu and layout.');
}finally{if(browser)await browser.close();server.kill();}
