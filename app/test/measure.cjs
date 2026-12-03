// I3-1 criterion: where the console's first line and the supporter's buy field start on a 390x844 screen (REVIEW_I2 W1, W3).
// Baseline cycle 42: console 379, buy 1333, supporter page 3229. Usage: node app/test/measure.cjs
const { serve, launch } = require('./browser-common.cjs'); const fs=require('fs'); const out=process.argv[2]; const srv=serve(8132);
(async()=>{const b=await launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('http://localhost:8132/app/play.html');await p.click('[data-id="healthy"]');await p.waitForURL(/console/,{timeout:60000});await p.waitForTimeout(800);
const c=await p.evaluate(()=>({kicker:Math.round(document.querySelector('main .kicker, main p').getBoundingClientRect().top+scrollY)}));
await p.goto('http://localhost:8132/');await p.click('a.door >> nth=1');await p.waitForSelector('#go');await p.click('#go');await p.waitForSelector('#buy');await p.waitForTimeout(500);
const s=await p.evaluate(()=>({len:document.documentElement.scrollHeight,buy:Math.round(document.querySelector('#amt').getBoundingClientRect().top+scrollY)}));
console.log(JSON.stringify({console:c,support:s}));await b.close();srv.close();})();
