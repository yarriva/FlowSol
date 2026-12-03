// I3-1 criterion: where the console's first line and the supporter's buy field start on a 390x844 screen (REVIEW_I2 W1, W3).
// Baseline cycle 42: console 379, buy 1333. Cycle 50 (I4-2): console 238, buy 799, nav fits. Gate (CI): buy < 844, no hidden nav items, console <= 379.
// Usage: node app/test/measure.cjs
const { serve, launch } = require('./browser-common.cjs'); const fs=require('fs'); const out=process.argv[2]; const srv=serve(8132);
(async()=>{const b=await launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('http://localhost:8132/app/play.html');await p.click('[data-id="healthy"]');await p.waitForURL(/console/,{timeout:60000});await p.waitForTimeout(800);
const c=await p.evaluate(()=>({kicker:Math.round(document.querySelector('main .kicker, main p').getBoundingClientRect().top+scrollY)}));
await p.goto('http://localhost:8132/');await p.click('a.door >> nth=1');await p.waitForSelector('#go');await p.click('#go');await p.waitForSelector('#buy');await p.waitForTimeout(500);
const s=await p.evaluate(()=>({len:document.documentElement.scrollHeight,buy:Math.round(document.querySelector('#amt').getBoundingClientRect().top+scrollY)}));
const nav=await p.evaluate(()=>{const n=document.querySelector('nav[aria-label="Sandbox"]');return {hidden:n.scrollWidth-n.clientWidth, items:[...n.querySelectorAll('a')].filter(a=>a.offsetParent).map(a=>a.textContent)}});
console.log(JSON.stringify({console:c,support:s,nav})); const bad=[]; if(s.buy>=844) bad.push('buy field below the first screen'); if(nav.hidden>0) bad.push('navigation items off-screen'); if(c.kicker>379) bad.push('console starts lower than the cycle 42 baseline'); if(bad.length){console.error('Phone layout gate failed: '+bad.join('; ')); process.exitCode=1;}await b.close();srv.close();})();
