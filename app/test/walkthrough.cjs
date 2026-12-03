// Newcomer walkthrough (I2-10, REVIEW_I2.md): creator and supporter paths at 390x844 and 1280x900, screenshots and a log.
// Usage: node app/test/walkthrough.cjs <out-dir>   (serves site/ on port 8131). Measurements for I3-1: app/test/measure.cjs.
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const root='/home/user/flowsol/site', out=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.xml':'application/xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0].split('#')[0]); if(p.endsWith('/'))p+='index.html'; const f=path.join(root,p); fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'}); r.end(d);});}).listen(8131);
(async()=>{ const b=await chromium.launch(); const log={};
 for (const [W,H,tag] of [[390,844,'m'],[1280,900,'d']]) {
  const ctx=await b.newContext({viewport:{width:W,height:H}}); const p=await ctx.newPage(); const err=[]; p.on('pageerror',x=>err.push(x.message)); p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
  let n=0; const shot=async(name,full=false)=>{ await p.waitForTimeout(400); await p.screenshot({path:`${out}/${tag}-${String(++n).padStart(2,'0')}-${name}.png`,fullPage:full}); };
  const t0=Date.now(); await p.goto('http://localhost:8131/'); await shot('home'); await shot('home-full',true);
  // creator path
  await p.click('a.door >> nth=0'); await p.waitForSelector('#next'); await shot('wiz1');
  let clicks=1; for(let i=0;i<4;i++){ await p.click('#next'); clicks++; await p.waitForTimeout(150);} await shot('wiz5');
  await p.click('#next'); clicks++; await p.waitForTimeout(4000); await shot('created',true);
  log[tag+'.afterCreate']=(await p.textContent('main')).replace(/\s+/g,' ').slice(0,600);
  log[tag+'.links']=await p.$$eval('main a, main button',as=>as.map(a=>a.textContent.trim()).filter(Boolean).slice(0,20));
  await p.goto('http://localhost:8131/app/console.html'); await p.waitForSelector('#crowd',{timeout:30000}); await shot('console',true);
  await p.click('#crowd'); await p.waitForTimeout(1500); await p.click('[data-close]'); await p.waitForTimeout(300); await shot('close-dialog'); await p.click('#dlg-yes'); await p.waitForTimeout(1500); await shot('closed',true);
  await p.click('#collect'); await p.waitForTimeout(300); if(await p.$('dialog[open]')) await p.click('#dlg-yes'); await p.waitForTimeout(1500); await shot('collected',true);
  log[tag+'.consoleNote']=(await p.textContent('#note').catch(()=>'')).slice(0,300);
  // supporter path from home door
  await p.goto('http://localhost:8131/'); await p.click('a.door >> nth=1'); await p.waitForSelector('#go'); await shot('open-card'); await p.click('#go'); await p.waitForSelector('#buy'); await shot('support',true);
  await p.fill('#amt','50'); await p.waitForTimeout(400); await shot('quote'); await p.click('#buy'); await p.waitForTimeout(300); if(await p.$('dialog[open]')) { await shot('buy-dialog'); await p.click('#dlg-yes'); } await p.waitForTimeout(1500); await shot('bought',true);
  log[tag+'.supNote']=(await p.textContent('#note').catch(()=>'')).slice(0,300);
  log[tag+'.errors']=err; log[tag+'.ms']=Date.now()-t0; log[tag+'.wizardClicks']=clicks; await ctx.close(); }
 fs.writeFileSync(out+'/log.json',JSON.stringify(log,null,1)); await b.close(); srv.close(); })().catch(e=>{console.error(e);process.exit(1)});
