// Local end-to-end check of the sandbox apps in a real browser (Playwright, Chromium).
// Not run in CI: the CI image has no browser installed (BLOCKERS B6). Run locally:
//   python3 infra/build_site.py && node app/test/e2e-playground.cjs <screenshot-dir>
// It plays every scenario, then exercises the playground bar (time, export, import, reset).
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const root='/home/user/flowsol/site'; const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8128);
(async () => { const o=process.argv[2]||'/tmp'; const b = await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:1000}}); const p = await ctx.newPage(); const e=[]; p.on('pageerror',x=>e.push(x.message)); p.on('dialog',d=>d.accept()); const R={};
 for (const id of ['healthy','silent','oversized','slowsale','sockpuppet','selfdeal','latereturn']) {
   await p.goto('http://localhost:8128/app/play.html'); await p.click(`[data-id="${id}"]`); await p.waitForURL(/console|support/,{timeout:60000}); await p.waitForSelector('.playbar'); await p.waitForTimeout(400);
   R[id]={url:p.url().split('/').pop(), note:await p.textContent('#note'), sub:(await p.textContent('.sub')).slice(0,110), fine:(await p.$$eval('.open-ms ~ .fine, .box .fine', (n) => n.map((x) => x.textContent).join(' | '))).slice(0,400)};
   if(id==='latereturn'){ await p.click('details.whyd >> nth=0'); R[id].why=(await p.textContent('details.whyd >> nth=0')).replace(/\s+/g,' ').slice(0,700); R[id].tl=(await p.textContent('.tl')).replace(/\s+/g,' ').slice(0,300); }
  if(id==='slowsale'){ await p.fill('#tamt','99999'); await p.click('#give'); await p.waitForTimeout(600); const d=p.locator('.hist details.whyd').first(); await d.click(); R.refusedWhy=(await d.textContent()).replace(/\s+/g,' ').slice(0,600); }
  if(id==='healthy') await p.screenshot({path:o+'/play-healthy.png'});
 }
 // playbar: time travel + export/import + reset
 await p.click('.playbar [data-d="30"]'); await p.waitForTimeout(400); R.dateAfter=await p.textContent('.playbar');
 await p.click('#pb-export'); const exp=await p.inputValue('dialog textarea'); R.exportLen=exp.length; await p.click('dialog #x');
 await p.click('#pb-import'); await p.fill('dialog textarea','not json'); await p.click('dialog #go'); R.importBad=await p.textContent('dialog #m'); await p.click('dialog #x');
 await p.click('#pb-import'); await p.fill('dialog textarea',exp); await p.click('dialog #go'); await p.waitForSelector('.playbar'); R.importOk=(await p.textContent('.sub')).slice(0,80);
 await p.click('#pb-share'); const link=await p.inputValue('dialog textarea'); await p.click('dialog #x'); R.linkLen=link.length; const subBefore=(await p.textContent('.sub')).slice(0,80);
 const c2=await b.newContext({viewport:{width:1280,height:900}}); const q=await c2.newPage(); q.on('pageerror',x=>e.push('open: '+x.message)); await q.goto(link); await q.waitForSelector('#go'); R.openCard=(await q.textContent('.card')).replace(/\s+/g,' ').slice(0,200); await q.click('#go'); await q.waitForSelector('.playbar'); await q.waitForTimeout(400); R.openedSub=(await q.textContent('.sub')).slice(0,80); R.linkSame=R.openedSub===subBefore;
 await q.goto('about:blank'); await q.goto(link.replace(/.{8}$/, 'AAAAAAAA')); await q.waitForTimeout(500); R.badLink=(await q.textContent('.card')).slice(0,120); await c2.close();
 await p.click('#pb-reset'); await p.waitForURL(/app\/$/); R.reset=p.url();
 const m=await ctx.newPage(); await m.setViewportSize({width:390,height:844}); await m.goto('http://localhost:8128/app/play.html'); R.ov=await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth); R.e=e;
 const fail = R.e.length || R.ov || !/refused/.test(R.oversized.note) || !/Completed/.test(R.healthy.sub) || !/run by Sam/.test(R.silent.sub) || !/run by Tal/.test(R.sockpuppet.sub) || !/\(95\.2%\) were bought by the project owner/.test(R.selfdeal.fine) || !/None of the sold tokens/.test(R.slowsale.fine) || !/✓ The receiver is a valid address.*✗ You hold enough tokens/.test(R.refusedWhy) || !/not performed/.test(R.latereturn.tl) || !/That happened here/.test(R.latereturn.why) || !R.linkSame || !/valid sandbox project/.test(R.badLink);
 console.log(JSON.stringify(R,null,1)); await b.close(); srv.close(); process.exit(fail ? 1 : 0); })();
