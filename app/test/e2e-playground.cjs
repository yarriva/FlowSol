// Local end-to-end check of the sandbox apps in a real browser (Playwright, Chromium).
// Runs in CI (job "browser", with the runner's Chrome via CHROME_PATH) and locally:
//   python3 infra/build_site.py && node app/test/e2e-playground.cjs <screenshot-dir>
// It plays every scenario, then exercises the playground bar (time, export, import, reset).
const { serve, launch } = require('./browser-common.cjs'); const srv=serve(8128);
(async () => { const o=process.argv[2]||'/tmp'; const b = await launch(); const ctx=await b.newContext({viewport:{width:1280,height:1000}}); const p = await ctx.newPage(); const e=[]; p.on('pageerror',x=>e.push(x.message)); p.on('dialog',d=>d.accept()); const R={};
 for (const id of ['healthy','silent','oversized','slowsale','sockpuppet','selfdeal','latereturn']) {
   await p.goto('http://localhost:8128/app/play.html'); await p.click(`[data-id="${id}"]`); await p.waitForURL(/console|support/,{timeout:60000}); await p.waitForSelector('.playbar'); await p.waitForTimeout(400);
   R[id]={url:p.url().split('/').pop(), note:await p.textContent('#note'), sub:(await p.textContent('.sub')).slice(0,110), fine:(await p.$$eval('.open-ms ~ .fine, .box .fine', (n) => n.map((x) => x.textContent).join(' | '))).slice(0,400), next:((await p.textContent('.next-step').catch(()=>''))||'').replace(/\s+/g,' ').trim().slice(0,200)};
   if(id==='latereturn'){ await p.click('details.whyd >> nth=0'); R[id].why=(await p.textContent('details.whyd >> nth=0')).replace(/\s+/g,' ').slice(0,700); R[id].tl=(await p.textContent('.tl')).replace(/\s+/g,' ').slice(0,300); }
  if(id==='slowsale'){ await p.fill('#tamt','99999'); await p.click('#give'); await p.waitForTimeout(600); const d=p.locator('.hist details.whyd').first(); await d.click(); R.refusedWhy=(await d.textContent()).replace(/\s+/g,' ').slice(0,600);  await p.reload(); await p.waitForSelector('.playbar'); await p.waitForTimeout(500); R.refusedAfterReload=(await p.$$eval('.hist li',l=>l.map(x=>x.textContent).filter(t=>/ — /.test(t)))).map(t=>t.replace(/\s+/g,' ').slice(0,120)); }
  if(id==='healthy') await p.screenshot({path:o+'/play-healthy.png'});
 }
 // I3-3: earlier projects are kept on the shelf; opening one keeps the current one
 { await p.click('#pb-projects'); await p.waitForSelector('dialog[open] .shelf'); const S={count:await p.$$eval('dialog[open] .shelf li',l=>l.length), cur:await p.textContent('dialog[open] .shelf li.cur strong'), first:await p.textContent('dialog[open] .shelf li:nth-child(2) strong')};
   const curSub=(await p.textContent('.sub')).slice(0,60); await p.click('dialog[open] [data-open="0"]'); await p.waitForSelector('.playbar'); await p.waitForTimeout(500);
   await p.click('#pb-projects'); await p.waitForSelector('dialog[open] .shelf'); S.afterCur=await p.textContent('dialog[open] .shelf li.cur strong'); S.afterNames=await p.$$eval('dialog[open] .shelf li:not(.cur) strong',l=>l.map(x=>x.textContent)); S.afterSteps=await p.$$eval('dialog[open] .shelf li:not(.cur) small',l=>l.map(x=>x.textContent).slice(0,2));
   await p.click('dialog[open] [data-open="0"]'); await p.waitForSelector('.playbar'); await p.waitForTimeout(500); S.backSame=(await p.textContent('.sub')).slice(0,60)===curSub; R.shelf=S; }
 // playbar: time travel + export/import + reset
 await p.click('.playbar [data-d="30"]'); await p.waitForTimeout(400); R.dateAfter=await p.textContent('.playbar');
 await p.click('#pb-export'); const exp=await p.inputValue('dialog textarea'); R.exportLen=exp.length; await p.click('dialog #x');
 await p.click('#pb-import'); await p.fill('dialog textarea','not json'); await p.click('dialog #go'); R.importBad=await p.textContent('dialog #m'); await p.click('dialog #x');
 await p.click('#pb-import'); await p.fill('dialog textarea',exp); await p.click('dialog #go'); await p.waitForSelector('.playbar'); R.importOk=(await p.textContent('.sub')).slice(0,80);
 await p.click('#pb-share'); const link=await p.inputValue('dialog textarea'); await p.click('dialog #x'); R.linkLen=link.length; const subBefore=(await p.textContent('.sub')).slice(0,80);
 const c2=await b.newContext({viewport:{width:1280,height:900}}); const q=await c2.newPage(); q.on('pageerror',x=>e.push('open: '+x.message)); await q.goto(link); await q.waitForSelector('#go'); R.openCard=(await q.textContent('.card')).replace(/\s+/g,' ').slice(0,200); await q.click('#go'); await q.waitForSelector('.playbar'); await q.waitForTimeout(400); R.openedSub=(await q.textContent('.sub')).slice(0,80); R.linkSame=R.openedSub===subBefore;
 await q.goto('about:blank'); await q.goto(link.replace(/.{8}$/, 'AAAAAAAA')); await q.waitForTimeout(500); R.badLink=(await q.textContent('.card')).slice(0,120); await c2.close();
 // I3-3: after a handover the new owner continues in the console: restart, close the open milestone, collect
 { await p.goto('http://localhost:8128/app/play.html'); await p.click('[data-id="silent"]'); await p.waitForURL(/support/,{timeout:60000}); await p.waitForSelector('.playbar');
   await p.goto('http://localhost:8128/app/console.html'); await p.waitForSelector('#next-go'); const N={kicker:await p.textContent('.kicker')};
   const go=async()=>{ await p.click('#next-go'); await p.waitForTimeout(300); if(await p.$('dialog[open]')) await p.click('#dlg-yes'); await p.waitForTimeout(1200); return (await p.textContent('.next-step')).replace(/\s+/g,' ').slice(0,140); };
   N.afterRestart=await go(); N.status1=(await p.textContent('.sub')).slice(0,90); N.afterClose=await go(); N.afterCollect=await go(); N.note=await p.textContent('#note');
   N.tl=(await p.textContent('.tl')).replace(/\s+/g,' ').slice(0,260); R.newOwner=N; }
 // I3-4 (R2): plain sentences show the exact call first, then run; a refused one is explained and kept
 { await p.goto('http://localhost:8128/app/play.html'); await p.click('[data-id="slowsale"]'); await p.waitForURL(/support/,{timeout:60000}); await p.waitForSelector('.playbar');
   await p.goto('http://localhost:8128/app/say.html'); await p.waitForSelector('#say'); const Y={};
   const say=async(t)=>{ await p.fill('#say',t); await p.click('#f button[type=submit]'); await p.waitForTimeout(200); return (await p.textContent('#pv')).replace(/\s+/g,' ').trim(); };
   const run=async()=>{ await p.click('#run'); await p.waitForTimeout(1200); return await p.textContent('#note'); };
   Y.buyPv=await say('Noa buys for 5 coins'); Y.buyNote=await run();
   Y.closePv=await say('Sam closes the milestone'); Y.closeNote=await run();
   Y.unknown=await say('make me rich'); Y.hasRun=!!(await p.$('#run'));
   Y.timePv=await say('wait 2 weeks'); Y.timeNote=await run();
   await p.reload(); await p.waitForSelector('#say'); Y.tl=(await p.textContent('.tl')).replace(/\s+/g,' ').slice(0,300); R.say=Y; }
 // I4-1: the test kit keeps notes across a reload and puts every note into the summary
 { const k=await b.newContext({viewport:{width:390,height:844}}); const w=await k.newPage(); w.on('pageerror',x=>e.push('kit: '+x.message)); await w.goto('http://localhost:8128/kit.html');
   await w.fill('#who','30s, never used a wallet'); await w.check('input[name="r-back"][value="hint"]'); await w.fill('#n-back','looked for a Pay button'); await w.check('input[name="r-silent"][value="alone"]'); await w.fill('#n-close','closed but did not collect'); await w.fill('#q1','after the baker says it is done');
   await w.click('#t-close'); await w.waitForTimeout(2200); await w.click('#t-close'); await w.reload(); await w.waitForSelector('#sum');
   const sum=await w.textContent('#sum'); R.kit={sum:sum.slice(0,700), kept:await w.inputValue('#n-back'), ov:await w.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)}; await k.close(); }
 // I4-3: keyboard paths: the people picker is one Tab stop with arrow keys; Say it runs with Enter
 { const k=await b.newContext({viewport:{width:390,height:844}}); const w=await k.newPage(); w.on('pageerror',x=>e.push('kb: '+x.message));
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="slowsale"]'); await w.waitForURL(/support/,{timeout:60000}); await w.waitForSelector('.playbar');
   const KB={}; await w.focus('[data-me][aria-checked="true"]'); KB.start=await w.textContent('.kicker'); await w.keyboard.press('ArrowRight'); await w.waitForTimeout(800);
   KB.after=await w.textContent('.kicker'); KB.focus=await w.evaluate(()=>document.activeElement.getAttribute('aria-checked')+':'+document.activeElement.textContent); KB.tabStops=await w.$$eval('.who [tabindex="0"]',l=>l.length);
   await w.keyboard.press('End'); await w.waitForTimeout(800); KB.end=await w.textContent('.kicker');
   await w.goto('http://localhost:8128/app/say.html'); await w.waitForSelector('#say'); await w.focus('#say'); await w.keyboard.type('wait 2 days'); await w.keyboard.press('Enter'); await w.waitForTimeout(300);
   KB.sayFocus=await w.evaluate(()=>document.activeElement.id); await w.keyboard.press('Enter'); await w.waitForTimeout(800); KB.sayNote=await w.textContent('#note'); R.kb=KB; await k.close(); }
 // I5-1: same story, two contracts: the banner link, the default story, keyboard switching and a direct link
 { const c5=await b.newContext({viewport:{width:390,height:844}}); const w=await c5.newPage(); w.on('pageerror',x=>e.push('compare: '+x.message)); const C={};
   await w.goto('http://localhost:8128/app/play.html'); C.banner=await w.getAttribute('.lab-banner a','href');
   await w.goto('http://localhost:8128/app/compare.html'); await w.waitForSelector('.steps'); C.money=(await w.textContent('#out')).replace(/\s+/g,' ');
   await w.focus('#pick [aria-checked="true"]'); await w.keyboard.press('ArrowRight'); await w.waitForFunction(()=>/silent/.test(document.querySelector('#out h2')?.textContent||'')); await w.waitForSelector('.steps');
   C.silent=(await w.textContent('#out')).replace(/\s+/g,' '); C.hash=await w.evaluate(()=>location.hash); C.focus=await w.evaluate(()=>document.activeElement.dataset.i); C.tabStops=await w.$$eval('#pick [tabindex="0"]',l=>l.length);
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#end'); await w.waitForSelector('.steps'); C.end=(await w.textContent('#out')).replace(/\s+/g,' ');
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#paused'); await w.waitForSelector('.steps'); C.paused=(await w.textContent('#out')).replace(/\s+/g,' ');
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#sold'); await w.waitForSelector('.steps'); C.sold=(await w.textContent('#out')).replace(/\s+/g,' ');
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#wallet'); await w.waitForSelector('.steps'); C.wallet=(await w.textContent('#out')).replace(/\s+/g,' ');
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#market'); await w.waitForSelector('.steps'); C.market=(await w.textContent('#out')).replace(/\s+/g,' ');
   C.fixOk = /An open decision \(D29\)/.test(C.wallet) && /Next: 0\.2\.0.*OwnerOmer.*Proposed fix \(P-S1\).*OwnerSam/.test(C.wallet) && /OwnerAvi.*OwnerNoa/.test(C.market);
   await w.goto('about:blank'); await w.goto('http://localhost:8128/app/compare.html#released'); await w.waitForSelector('.steps'); C.released=(await w.textContent('#out')).replace(/\s+/g,' ');
   C.sidesVisible = await w.$$eval('.steps .side', (l) => l.length === 10 && l.every((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height > 0; }));
   C.t1Ok = C.sidesVisible && /An open question for the owner \(FINDINGS T1\)/.test(C.released) && /Not done in this timeline\./.test(C.released) && /Refused: There's no money to collect yet/.test(C.released) && /Sam's coins10,000/.test(C.released);
   C.newOk = /Milestones2.*Milestones1/.test(C.paused) && /Refused: The project isn't active/.test(C.paused) && /OwnerSam.*Sam's tokens0/.test(C.sold) && /OwnerAvi/.test(C.sold);
   R.compare={banner:C.banner,hash:C.hash,focus:C.focus,tabStops:C.tabStops,money:C.money.slice(-420),silent:C.silent.slice(-420),end:C.end.slice(-300),newOk:C.newOk,fixOk:C.fixOk,t1Ok:C.t1Ok,released:C.released.slice(0,300),wallet:C.wallet.slice(-500),paused:C.paused.slice(0,600)};
   R.compareFail = C.banner!=='compare.html' || !/Not possible: this contract has no such action\..*Money in the contract27\.2 coins.*Accepted by the contract\..*Money in the contract0 coins/.test(C.money) || !/OwnerSam.*ProjectPaused/.test(C.silent) || C.hash!=='#silent' || C.focus!=='1' || C.tabStops!==1 || !/ProjectCompleted/.test(C.end) || !C.newOk || !C.fixOk || !C.t1Ok; await c5.close(); }
 // I5-2: every link to the comparison from the product pages opens the story it promises
 { const c6=await b.newContext({viewport:{width:1280,height:900}}); const w=await c6.newPage(); w.on('pageerror',x=>e.push('cmplink: '+x.message)); R.cmpLinks={};
   for (const pg of ['index.html','guide-supporters.html','guide-creators.html']) { await w.goto('http://localhost:8128/'+pg); const hs=await w.$$eval('a[href^="app/compare.html#"]',l=>l.map(x=>x.href));
     for (const h of hs) { await w.goto('about:blank'); await w.goto(h); await w.waitForSelector('.steps'); R.cmpLinks[pg+' '+h.split('#')[1]]=await w.textContent('#out h2'); } }
   const want={money:/money go/,silent:/goes silent/,wallet:/second wallet/,released:/released money/,puppetbuys:/second wallet buys/,capture:/at the last moment pays/}; const CL=Object.entries(R.cmpLinks); R.cmpLinkFail = CL.length!==10 || CL.some(([k,v])=>!want[k.split(' ')[1]]?.test(v)); await c6.close(); }
 // I9-1: the creator's promise for supporters, and a deliberate handover in the console
 { const c7=await b.newContext({viewport:{width:390,height:844}}); const w=await c7.newPage(); w.on('pageerror',x=>e.push('i91: '+x.message)); w.on('dialog',d=>d.accept()); const H={};
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="healthy"]'); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#promise'); H.promise=(await w.textContent('#promise')).replace(/\s+/g,' ').slice(0,600);
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="slowsale"]'); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#handover'); H.before=await w.textContent('.kicker');
   await w.selectOption('#heir', '2'); await w.click('#handover'); if (await w.$('#dlg-yes')) await w.click('#dlg-yes'); await w.waitForTimeout(900);
   H.note=await w.textContent('#note').catch(()=>''); H.after=await w.textContent('.kicker'); await w.reload(); await w.waitForSelector('.kicker'); H.reloaded=await w.textContent('.kicker');
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#promise'); H.sub=(await w.textContent('.sub')).slice(0,120);
   R.i91=H; R.i91Fail = !/What the creator promised/.test(H.promise) || !/The contract's own status line.*In plain words: the owner has been active within the last 3 months/.test(H.promise) || !/run by Noa/.test(H.sub) || !/Noa/.test(H.reloaded); await c7.close(); }
 // I9-2: allowances in the supporter app; opening or pausing a milestone while the project is paused
 { const c8=await b.newContext({viewport:{width:390,height:844}}); const w=await c8.newPage(); w.on('pageerror',x=>e.push('i92: '+x.message)); w.on('dialog',d=>d.accept()); const H={};
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="silent"]'); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#allow'); await w.click('[data-me="1"]'); await w.waitForSelector('#allow');
   await w.selectOption('#spender','2'); await w.fill('#aamt','2'); await w.click('#setallow'); await w.waitForTimeout(700); H.setNote=await w.textContent('#note'); H.gave=await w.textContent('#gave');
   await w.click('[data-me="2"]'); await w.waitForSelector('#movefor'); H.got=await w.textContent('#got');
   await w.selectOption('#ffrom','1'); await w.selectOption('#fto','3'); await w.fill('#famt','1.5'); await w.click('#movefor'); await w.waitForTimeout(700); H.moveNote=await w.textContent('#note'); H.got2=await w.textContent('#got');
   await w.fill('#famt','1'); await w.click('#movefor'); await w.waitForTimeout(700); H.overNote=await w.textContent('#note');
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#paused-ms'); H.paused=await w.textContent('#paused-ms'); H.closeBtns=(await w.$$('[data-close]')).length;
   await w.click('[data-pause="1"]'); await w.waitForTimeout(900); H.pauseNote=await w.textContent('#note'); H.chip=await w.textContent('.ms:nth-of-type(2) .chip').catch(()=>'');
   R.i92=H; R.i92Fail = !/allowed Noa to move up to 2 tokens/.test(H.setNote) || !/Noa up to 2 tokens/.test(H.gave) || !/Sam allows you up to 2 of their tokens/.test(H.got) || !/Done: Noa moved 1\.5 of Sam's tokens to Avi/.test(H.moveNote) || !/up to 0\.5 of their tokens/.test(H.got2) || !/aren't allowed to move that many/.test(H.overNote) || !/nobody can buy/.test(H.paused) || H.closeBtns!==0 || !/^Done/.test(H.pauseNote); await c8.close(); }
 // I10-1: a project on today's live contract (0.1.68), in the same console, supporter app and "Say it"
 { const c9=await b.newContext({viewport:{width:390,height:844}}); const w=await c9.newPage(); w.on('pageerror',x=>e.push('i101: '+x.message)); const H={}; const T=async(sel)=>((await w.textContent(sel).catch(()=>''))||'').replace(/\s+/g,' ');
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="today"]'); await w.waitForURL(/console/,{timeout:60000}); await w.waitForSelector('#today-note');
   H.banner=await T('.lab-banner'); H.stats=await T('.stats'); H.ms=await T('.ms'); H.whys=(await w.$$('.whyd')).length; H.why=await T('.tl'); H.collect=!!(await w.$('#collect'));
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#today-money'); H.take=await T('#takeover'); H.takeBtn=!!(await w.$('button#takeover'));
   H.date0=await T('.playbar .date'); await w.click('#wait'); await w.waitForTimeout(800); H.promise=await T('#promise'); H.date1=await T('.playbar .date');
   await w.click('#wait'); await w.waitForTimeout(800); H.promise2=await T('#promise');
   await w.goto('http://localhost:8128/app/say.html'); await w.waitForSelector('#say'); await w.fill('#say','Collect the money'); await w.press('#say','Enter'); await w.waitForTimeout(400); H.say=await T('#pv'); H.chips=await T('.chips');
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#renounce'); await w.click('#renounce'); await w.click('#dlg-yes'); await w.waitForTimeout(900);
   H.note=await T('#note'); H.next=await T('.next-step'); await w.reload(); await w.waitForSelector('.next-step'); H.reloaded=await T('.next-step');
   await w.click('#pb-share'); await w.waitForTimeout(800); const L=await w.evaluate(()=>{const t=document.querySelector('dialog[open] textarea, dialog[open] input'); return t?t.value:'';});
   await w.goto(L.replace(/^https?:\/\/[^/]+/,'http://localhost:8128')); await w.waitForSelector('#contract'); H.preview=await T('#contract'); await w.click('#go'); await w.waitForURL(/console/,{timeout:60000}); await w.waitForSelector('.playbar'); H.linkBanner=await T('.lab-banner');
   R.i101=H; R.i101Fail = !/Today's live contract \(0\.1\.68\)/.test(H.preview) || !/runs today's live contract/.test(H.linkBanner) || !/2026-01-16/.test(H.date0) || !/2026-07-16/.test(H.date1) || !/runs today's live contract/.test(H.banner) || !/Never: no payout/.test(H.stats) || !/FINDINGS F4/.test(H.ms) || H.whys===0 || !/the project's own status isn't checked/.test(H.why) || H.collect || H.takeBtn || !/supporters can't hand control over/.test(H.take) || !/runs to 270 days, not 180/.test(H.promise) || !/the read fails/.test(H.promise2) || !/has no way to pay money out/.test(H.say) || /Complete the project/.test(H.chips) || !/Done: Gave up ownership/.test(H.note) || !/Nobody owns the project/.test(H.next) || !/Nobody owns the project/.test(H.reloaded); await c9.close(); }
 // I13-1: whom a handover would pick, worked out on a copy of the project (the saved project must not change)
 { R.i131={}; const want={ silent:/In 181 days, if the owner stays silent, the contract would give control to Noa, who holds 80 tokens\. That isn't the largest holder: Maya \(creator\) holds 1,720\..*FINDINGS F25/,
     grab:/^If someone hands control over now, the contract would give control to Sam, who holds 100 tokens\.$/, 'today-paused':/^While the project is paused, today's contract can't hand control over/, healthy:/^The project is completed or archived/ };
   for (const id of Object.keys(want)) { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i131 '+id+': '+x.message));
     await w.goto('http://localhost:8128/app/play.html'); await w.click(`[data-id="${id}"]`); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
     await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#pick'); const saved=await w.evaluate(()=>localStorage.getItem('flowsol.session.v1'));
     await w.waitForFunction(()=>!/Working out/.test(document.getElementById('pick').textContent),null,{timeout:30000});
     const t=(await w.textContent('#pick')).replace(/\s+/g,' ').trim(); const after=await w.evaluate(()=>localStorage.getItem('flowsol.session.v1'));
     R.i131[id]={ok: want[id].test(t) && !!saved && saved===after, t}; await c.close(); }
   R.i131Fail = Object.values(R.i131).some((x)=>!x.ok); }
 // I13-2: story "stale" (F25): opens as Noa; the safeguard names Sam with 0 tokens; pressing it hands control to Sam
 { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i132: '+x.message)); const T=(s)=>(s||'').replace(/\s+/g,' ').trim();
   await w.goto('http://localhost:8128/app/play.html#stale'); await w.keyboard.press('Enter'); await w.waitForURL(/support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.waitForFunction(()=>document.getElementById('pick') && !/Working out/.test(document.getElementById('pick').textContent),null,{timeout:30000});
   R.i132={ kicker:T(await w.textContent('.kicker')), next:T(await w.textContent('.next-step')), pick:T(await w.textContent('#pick')) };
   await w.click('#takeover'); await w.waitForSelector('dialog[open]'); R.i132.dlg=T(await w.textContent('#dlg-b')); await w.click('#dlg-yes'); await w.waitForFunction(()=>/run by Sam/.test(document.querySelector('.sub')?.textContent||''),null,{timeout:30000}).catch(()=>{});
   R.i132.after=T(await w.textContent('.sub')); await c.close();
   R.i132Fail = !/you are Noa/.test(R.i132.kicker) || !/Avi, who runs the project now, has been silent/.test(R.i132.next) || !/would give control to Sam, who holds 0 tokens\. That isn't the largest holder: Noa holds 40/.test(R.i132.pick)
     || !/^Control would go to Sam, who holds 0 tokens, and buying pauses until they restart the project\.$/.test(R.i132.dlg) || !/run by Sam/.test(R.i132.after); }
// HQ flowsol-owner-stage-signoff: rendered colour of the five labels on /, and the published stages against state.json
 { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('stg: '+x.message));
   await w.goto('http://localhost:8128/#development'); await w.waitForSelector('.stage-key');
   const got=await w.evaluate(async()=>{ const col=(el)=>getComputedStyle(el).color; const key={}; document.querySelectorAll('.stage-key .pill').forEach((p)=>key[p.textContent.trim()]=col(p));
     const st=await (await fetch('state.json')).json(); const rows=st.stages.map((s)=>{ const p=document.querySelector(`#stage-${s.n} .stage-meta .pill`); return {n:s.n,label:s.label,text:p.textContent.trim(),color:col(p),appr:document.querySelector(`#stage-${s.n} .stage-approval`).textContent}; }); return {key,rows}; });
   const want={'Pending':'rgb(147, 164, 160)','In progress':'rgb(143, 208, 255)','Awaiting approval':'rgb(242, 184, 102)','Signed off':'rgb(116, 220, 158)','Blocked':'rgb(255, 148, 134)'};
   R.stg=got; R.stgFail = Object.entries(want).some(([k,v])=>got.key[k]!==v) || got.rows.some((r)=>r.text!==r.label || r.color!==want[r.label] || (r.label==='Signed off')!==/Signed off by the owner: D\d+\. Scope: /.test(r.appr)) || got.rows[0].label!=='Signed off'; await c.close(); }
   // I25-2 (D22): the side-by-side comparison opens the main page; slider and switch change it, keyboard too, at 1280 and 390.
 { const V={}; for (const [w,h] of [[1280,900],[390,844]]) { const c=await b.newContext({viewport:{width:w,height:h}}); const q=await c.newPage(); q.on('pageerror',x=>e.push('vs: '+x.message)); await q.goto('http://localhost:8128/');
   const t=async()=>({c:await q.textContent('#vs-cbig'),f:await q.textContent('#vs-fbig'),ft:await q.textContent('#vs-ftext')});
   const o={first:await q.evaluate(()=>{const m=document.querySelector('main'); const a=m.querySelector('#compare'), s=m.querySelector('#sandbox'); return !!a && !!s && !!(a.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING);}), start:await t()};
   await q.focus('#vs-m'); for (let k=0;k<4;k++) await q.keyboard.press('ArrowRight'); o.m4=await t(); o.label=await q.textContent('#vs-mlabel');
   await q.focus('#vs-silent'); await q.keyboard.press('Enter'); o.pressed=await q.getAttribute('#vs-silent','aria-pressed'); o.silent=await t(); o.valuetext=await q.getAttribute('#vs-m','aria-valuetext'); o.say=await q.textContent('#vs-say'); o.live=await q.evaluate(()=>[...document.querySelectorAll('#compare [aria-live]')].map(x=>x.id));
   o.ov=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth); o.ids=await q.evaluate(()=>['top','sandbox','how','try','roles','risks','details','faq','development','compare'].filter(x=>!document.getElementById(x)));
   if (w===390 && process.argv[2]) { await q.locator('#compare').screenshot({path:require('path').join(process.argv[2],'vs-390.png')}); }
   V[w]=o; await c.close(); }
   R.vs=V; R.vsFail = Object.values(V).some(o=>!o.first || o.start.f!=='$0' || o.label!=='Month 4' || o.m4.f!=='$3,000 released · $3,500 locked' || o.pressed!=='true' || o.silent.c!=='$10,000 gone' || o.silent.f!=='$3,000 released · $3,500 locked' || !/anyone can hand control to the largest holder other than the creator/.test(o.silent.ft) || o.ov || o.ids.length || o.valuetext!=='Month 9. Typical campaign: $10,000 gone. Flow.Sol: $3,000 released · $3,500 locked.' || !/^The creator goes silent in month 5\. Month 9\..*collect its money\.$/.test(o.say) || o.live.join()!=='vs-say'); }
// HQ flowsol-sandbox-version-label: the chooser names each story's contract, and the console's banner names the same one
 { R.hqv={}; for (const [id,want] of [['today',/0\.1\.68/],['healthy',/next version.*template 0\.2/i]]) { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('hqv '+id+': '+x.message)); const T=async(sel)=>((await w.textContent(sel).catch(()=>''))||'').replace(/\s+/g,' ').trim();
     await w.goto('http://localhost:8128/app/play.html'); const lead=await T('.lead'); const card=await T(`[data-story="${id}"] .ver`);
     await w.click(`[data-id="${id}"]`); await w.waitForURL(/console/,{timeout:60000}); await w.waitForSelector('.playbar'); const banner=await T('.lab-banner');
     R.hqv[id]={lead,card,banner,ok: want.test(card) && want.test(banner) && /0\.1\.68/.test(lead) && /next version/.test(lead) && !/Each scenario plays a sequence of actions on the next version/.test(lead)}; await c.close(); }
   R.hqvFail = Object.values(R.hqv).some((x)=>!x.ok); }
 // I20-2: sentences found by the wider prediction finder, in the case where nobody but the owner holds tokens
 { R.i192={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i192: '+x.message));
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); const S=await openSession(); await S.act({fn:'setMilestoneStatus',args:[0,1],from:0,label:'p'}); await S.advance(181*86400,'w'); });
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#promise'); await w.waitForTimeout(1500); R.i192.page=(await w.textContent('main')).replace(/\s+/g,' ');
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#complete'); await w.waitForTimeout(600); await w.click('#complete'); await w.waitForSelector('dialog[open]'); R.i192.end=(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim(); await w.click('#dlg-no');
   await c.close();
   R.i192Fail = /supporters can ask for the handover now/.test(R.i192.end) || /any supporter can hand control over now/.test(R.i192.page) || !/would refuse one now: No holder other than the owner/.test(R.i192.page) || !/any supporter can ask the contract to hand control to the holder it picks from its list, shown below/.test(R.i192.page); }
 // I19-2: the supporter app's handover confirmation, next step and purchase quote, in each state, worked out on a copy
 { R.i191={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i191: '+x.message));
   const T=async s=>(await w.$(s))?(await w.textContent(s)).replace(/\s+/g,' ').trim():null;
   const mk=async(steps)=>{ await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async(steps)=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); const S=await openSession(); for (const st of steps) { if (st.wait) await S.advance(st.wait*86400,'w'); else await S.act(st); } },steps); await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#promise'); await w.waitForTimeout(1500); };
   const ask=async()=>{ await w.click('button#takeover'); await w.waitForSelector('dialog[open]'); const t=await T('#dlg-b'); await w.click('#dlg-no'); return t; };
   const buy={fn:'buyCurrentOpenMilestoneTokens',from:1,value:'20000000000000000000',label:'b'}, tk={fn:'triggerInactivityTakeover',from:2,label:'t'};
   await mk([{wait:160}]); R.i191.d160none=await T('.next-step');
   await mk([buy,{wait:10}]); R.i191.early=await ask();
   await mk([buy,{wait:181}]); R.i191.due=await ask();
   await mk([buy,{wait:181},tk]); R.i191.quote=await T('#quote');
   await mk([buy,{wait:181},tk,{wait:181}]); R.i191.alone=await T('.next-step'); R.i191.aloneAsk=await ask();
   await mk([buy,{fn:'setMilestoneStatus',args:[0,1],from:0,label:'p'},{fn:'setProjectStatus',args:[2],from:0,label:'c'}]); R.i191.ended=await ask();
   await c.close();
   R.i191Fail = !/^The contract would refuse this now: it works only after 180 days without owner activity, which is 171 days from now\.$/.test(R.i191.early)
     || !/^Control would go to Sam, who holds 13\.3333 tokens, and buying pauses until they restart the project\.$/.test(R.i191.due)
     || !/^Buying is paused, so the contract would refuse a purchase now\. It opens again when Sam restarts the project\.$/.test(R.i191.quote)
     || !/Sam, who runs the project now, has been silent for 181 days, but the contract would refuse a handover now\. No holder other than the owner is on the contract's list/.test(R.i191.alone) || /Any supporter can now/.test(R.i191.alone)
     || !/^The contract would refuse this now\. No holder other than the owner/.test(R.i191.aloneAsk)
     || !/The creator has been silent for 160 days\. Even after 180 days, the contract would refuse a handover as things stand: No holder other than the owner is on the contract's list/.test(R.i191.d160none)
     || !/^The contract would refuse this now\. The project is completed or archived, so control can no longer be handed over\.$/.test(R.i191.ended); }
 // I18-2 (F31): the console says only "I'm still active" restarts the 180-day count, and the handover confirmation says the new owner inherits it
 { R.i182={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i182: '+x.message));
   const mk=async(id,ver,days)=>{ await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async([id,ver,days])=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id===id).config,ver); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:'20000000000000000000',label:'buy'}); await S.advance(days*86400,'wait'); },[id,ver,days]); await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#clock'); await w.waitForTimeout(600); };
   const ho=async(k='4')=>{ await w.selectOption('#heir',k); await w.click('#handover'); await w.waitForSelector('dialog[open]'); const t=(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim(); await w.click('#dlg-no'); return t; };
   await mk('silent',undefined,181); R.i182.clock=(await w.textContent('#clock')).replace(/\s+/g,' ').trim(); R.i182.next=await ho(); R.i182.toSam=await ho('1'); await w.click('[data-pause]'); await w.waitForTimeout(1000); await w.click('#complete'); await w.waitForSelector('dialog[open]'); R.i182.endSilent=(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim(); await w.click('#dlg-no');
   await mk('today','0.1.68',100); R.i182.clockToday=(await w.textContent('#clock')).replace(/\s+/g,' ').trim(); R.i182.today=await ho();
   await c.close();
   R.i182Fail = !/^The 180-day count was last restarted 181 days ago\. Only “I'm still active” restarts it\. Adding, closing, pausing or opening milestones, collecting and handing the project over don't count/.test(R.i182.clock)
     || !/Lea starts with 181 days already gone\. Any supporter can ask for the handover right away, which would hand control to Sam \(FINDINGS F31\)\.$/.test(R.i182.next)
     || !/Sam starts with 181 days already gone\. No handover would happen now\. No holder other than the owner is on the contract's list, so there is no one to hand control to \(FINDINGS F31\)\.$/.test(R.i182.toSam)
     || !/To be paid for delivered work, press “I'm still active” first \(closing now would hand control over instead\), then open the milestone and close it before ending the project\. You've been inactive for more than 180 days, so supporters can ask for the handover now\. Ending the project stops that for good: the handover is refused once a project is completed or archived \(FINDINGS F32\)\.$/.test(R.i182.endSilent)
     || !/^The 180-day count was last restarted 100 days ago\. Only “I'm still active” restarts it\. Adding, closing, pausing or opening milestones and handing/.test(R.i182.clockToday)
     || !/Lea starts with 100 days already gone\. In 81 days, the next milestone Lea adds or closes would hand control to Sam, unless Lea presses “I'm still active” first \(FINDINGS F31\)\.$/.test(R.i182.today) || /collect/.test(R.i182.today); }
 // I18-1 (F30): ending the project with a paused milestone that holds coins: the console warns first, the supporter app says the coins are locked
 { R.i181={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i181: '+x.message));
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:'20000000000000000000',label:'buy'}); await S.act({fn:'setMilestoneStatus',args:[0,1],from:0,label:'pause'}); });
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#complete'); await w.waitForTimeout(600);
   await w.click('#complete'); await w.waitForSelector('dialog[open]'); R.i181.complete=(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim(); await w.click('#dlg-no');
   await w.click('#archive'); await w.waitForSelector('dialog[open]'); R.i181.archive=(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim(); await w.click('#dlg-yes'); await w.waitForTimeout(1200);
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#promise'); await w.waitForTimeout(600); R.i181.support=(await w.textContent('.next-step')).replace(/\s+/g,' ').trim();
   await c.close();
   R.i181Fail = !/is paused with 20 coins in it\. After this it can't be closed or reopened, and nobody can collect them: they stay locked in the contract for good \(FINDINGS F30\)\./.test(R.i181.complete) || !/^After this no milestone can be opened again\./.test(R.i181.complete)
     || !/^Archiving is final\. .*locked in the contract for good/.test(R.i181.archive)
     || !/The project is archived\..*The contract still holds 20 coins from a milestone that was paused when the project ended\./.test(R.i181.support); }
 // I17-3: after 181 days of owner inactivity the console's previews say what really happens: next version, the action is replaced by a handover; today's contract does both
 { R.i173={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i173: '+x.message));
   const D=async()=>(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim();
   const mk=async(id,ver,coins)=>{ await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async([id,ver,coins])=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id===id).config,ver); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:coins,label:'buy'}); await S.advance(181*86400,'181 days'); },[id,ver,coins]); await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#addpre h3'); await w.waitForTimeout(900); };
   await mk('silent',undefined,'20000000000000000000'); R.i173.add=(await w.textContent('#addpre')).replace(/\s+/g,' ');
   await w.click('[data-close]'); await w.waitForSelector('dialog[open]'); R.i173.close=await D(); await w.click('#dlg-no');
   await mk('today','0.1.68','27200000000000000000'); await w.click('[data-close]'); await w.waitForSelector('dialog[open]'); R.i173.today=await D(); await w.click('#dlg-no');
   await c.close();
   R.i173Fail = !/Not added if you press it: you've been inactive for more than 180 days, so the next version hands control to Sam instead and pauses the project\./.test(R.i173.add) || /If every token sells/.test(R.i173.add)
     || !/^You've been inactive for more than 180 days\. Confirming would not close “Ovens and permits”: the next version hands control to Sam instead and pauses the project\.$/.test(R.i173.close)
     || !/89,990 unsold tokens move to you.*this would also hand control to Sam and pause the project\./.test(R.i173.today); }
 // I17-2: closing and collecting show numbers from a copy of the project, on the next version and today's contract
 { R.i172={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i172: '+x.message));
   const D=async()=>(await w.textContent('#dlg-b')).replace(/\s+/g,' ').trim();
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:'20000000000000000000',label:'buy'}); });
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('[data-close]'); await w.click('[data-close]'); await w.waitForSelector('dialog[open]'); R.i172.close=await D();
   if (process.env.SHOTS) await w.locator('dialog[open]').screenshot({path:process.env.SHOTS+'/close-dlg-390.png'});
   await w.click('#dlg-yes'); await w.waitForTimeout(1200); await w.click('#collect'); await w.waitForSelector('dialog[open]'); R.i172.collect=await D(); await w.click('#dlg-no');
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='today').config,'0.1.68'); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:'27200000000000000000',label:'buy'}); });
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('[data-close]'); await w.click('[data-close]'); await w.waitForSelector('dialog[open]'); R.i172.today=await D(); await w.click('#dlg-no');
   await c.close();
   R.i172Fail = !/Its 20 coins become yours to collect\. 1,986\.6667 unsold tokens move to you, so you'll hold 1,986\.6667 of the 8,000 tokens \(24\.8%\)\..*FINDINGS F25/.test(R.i172.close)
     || !/^20 coins move to your account\. Nothing is left in the contract\.$/.test(R.i172.collect)
     || !/The coins stay in the contract.*89,990 unsold tokens move to you, so you'll hold 89,990 of the 360,000 tokens \(24\.9%\)\./.test(R.i172.today) || /F25/.test(R.i172.today); }
 // I17-1: the creator console previews adding a milestone (on a copy): price against the previous milestone, supply left, refusals, F19 on today's contract
 { R.i171={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i171: '+x.message));
   const T=async()=>(await w.textContent('#addpre')).replace(/\s+/g,' ').trim(); const settle=async()=>{ await w.waitForTimeout(900); };
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); });
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#addpre h3',{timeout:30000}); R.i171.def=await T();
   const n0=await w.evaluate(()=>JSON.parse(localStorage.getItem('flowsol.session.v1')).actions.length);
   await w.fill('#nk','99999999'); await settle(); R.i171.huge=await T();
   await w.fill('#nk','1000'); await w.fill('#np','5'); await settle(); R.i171.up=await T();
   R.i171.unchanged = n0===await w.evaluate(()=>JSON.parse(localStorage.getItem('flowsol.session.v1')).actions.length);
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="today"]'); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.goto('http://localhost:8128/app/console.html'); await w.waitForSelector('#addpre h3'); await w.fill('#nk','99999999'); await settle(); R.i171.today=await T();
   if (process.env.SHOTS) await w.locator('#addpre').screenshot({path:process.env.SHOTS+'/addpre-390.png'});
   await c.close();
   R.i171Fail = !R.i171.unchanged || !/raises 1,000 coins\.\s?Supporters get 50% more tokens per coin than in “Ovens and permits” \(priced 1\.5\).*\(SCENARIOS S4\)\.\s?Afterwards 5,000 tokens are left for later milestones\./.test(R.i171.def)
     || !/The contract would refuse this: That's more tokens than are left unassigned\./.test(R.i171.huge) || !/70% fewer tokens per coin/.test(R.i171.up)
     || !/Today's contract accepts this, but it holds only 270,000 tokens in all, so purchases would be refused once those run out.*\(FINDINGS F19\)\.\s?Supporters get 220% more/.test(R.i171.today) || /If every token sells/.test(R.i171.today); }
 // I16-2: the supporter app offers what helps: from day 150 a warning that links the tested options; after 180 days the next step says what asking soon does
 { R.i162={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i162: '+x.message));
   const T=(s)=>s.replace(/\s+/g,' ').trim(); await w.goto('http://localhost:8128/app/play.html');
   await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); saveNew(SCENARIOS.find(x=>x.id==='silent').config); const S=await openSession(); await S.act({fn:'buyCurrentOpenMilestoneTokens',from:1,value:'20000000000000000000',label:'b'}); await S.advance(160*86400,'160 days'); sessionStorage.setItem('flowsol.me','1'); });
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('.next-step'); R.i162.d160=T(await w.textContent('.next-step'));
   R.i162.helps=T(await w.textContent('#helps'));
   await w.click('.next-step a[href="safeguard.html#act-h"]'); await w.waitForSelector('.case.act',{timeout:120000}); R.i162.acts=(await w.$$('.case.act')).length;
   await w.goto('http://localhost:8128/app/play.html'); await w.evaluate(async()=>{ const { openSession }=await import('./session.js'); const S=await openSession(); await S.advance(21*86400,'21 days'); });
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('.next-step'); R.i162.d181=T(await w.textContent('.next-step'));
   if (process.env.SHOTS) await w.locator('#helps').screenshot({path:process.env.SHOTS+'/helps-390.png'});
   await w.goto('http://localhost:8128/guide-supporters.html'); await w.click('a[href="app/safeguard.html#act-h"]'); await w.waitForSelector('.case.act',{timeout:120000}); R.i162.guide=(await w.$$('.case.act')).length;
   await c.close();
   R.i162Fail = R.i162.guide!==7 || !/has been silent for 160 days\. In 20 days any supporter can ask for the handover\. Asking soon after that stops a later buyer from taking control\./.test(R.i162.d160) || R.i162.acts!==7
     || !/has been silent for 181 days\..*Asking soon also stops anyone who buys from now on from taking control; it doesn't undo what was done before\. Until someone asks, the owner can still pause the milestone and mark the project completed, which blocks the handover for good and locks the coins in the paused milestone \(FINDINGS F32, F30\)\./.test(R.i162.d181) || !/^What helps: asking for the handover as soon as 180 days have passed pauses buying/.test(R.i162.helps); }
 // I15-2: the guide's F27 link opens the capture story; the late buyer ends +27.2 in 0.2.0, the earlier supporter +50 with the fix
 { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i152: '+x.message));
   await w.goto('http://localhost:8128/guide-supporters.html'); await w.click('a[href="app/compare.html#capture"]'); await w.waitForFunction(()=>/What this shows/.test(document.getElementById('out')?.textContent||''),null,{timeout:60000});
   const t=(await w.textContent('#out')).replace(/\s+/g,' '); R.i152={sg:await w.locator('.sum .sg-link a').count(), title:/F27: taking control at the last moment pays/.test(t), avi:/Avi's coins, change\+27\.2/.test(t), sam:/Sam's coins, change\+50/.test(t)}; await c.close();
   R.i152Fail = !R.i152.title || !R.i152.avi || !R.i152.sam || R.i152.sg!==1; }
 // I14-2: the safeguard table is reached from the guide, the comparison page and the supporter app (next and today)
 { R.i142={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i142: '+x.message));
   const lands=async(k)=>{ await w.waitForURL(/safeguard\.html$/,{timeout:30000}); await w.waitForSelector('.case',{timeout:90000}); R.i142[k]=(await w.$$('.case[data-case]')).length; };
   await w.goto('http://localhost:8128/guide-supporters.html'); await w.click('a[href="app/safeguard.html"]'); await lands('guide');
   await w.goto('http://localhost:8128/app/compare.html'); await w.waitForSelector('#pick button'); await w.click('.lead a[href="safeguard.html"]'); await lands('compare');
   for (const id of ['silent','today']) { await w.goto('http://localhost:8128/app/play.html'); await w.click(`[data-id="${id}"]`); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
     await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('.sg-link a'); await w.click('.sg-link a'); await lands('support-'+id); }
   await c.close(); R.i142Fail = ['guide','compare','support-silent','support-today'].some((k)=>R.i142[k]!==8); }
 // I14-1: the safeguard table, every case on three contracts, read at 390 px; one link per case opens its story
 { R.i141={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i141: '+x.message));
   await w.goto('http://localhost:8128/app/safeguard.html'); await w.waitForSelector('.case',{timeout:90000});
   R.i141.cells=await w.$$eval('.case[data-case]',xs=>xs.map(x=>x.dataset.case+':'+[...x.querySelectorAll('.cell')].map(c=>c.querySelector('.who').textContent.replace('Control: ','')+(c.classList.contains('concern')?'!':'')).join(',')));
   await w.waitForSelector('.case.act',{timeout:120000}); R.i141.acts=await w.$$eval('.case.act',xs=>xs.map(x=>x.dataset.act+':'+[...x.querySelectorAll('.mark')].map(m=>m.textContent.split(/[:·]/)[0].trim()).join('/')));
  R.i141.overflow=await w.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  R.i141.sum=(await w.textContent('.sum')).replace(/\s+/g,' ').trim(); R.i141.lm=(await w.textContent('[data-case="lastminute"] .cell:nth-child(2) .coins')).trim();
   if (process.env.SHOTS) { await w.screenshot({path:process.env.SHOTS+'/safeguard-390-top.png'}); await w.locator('[data-case="staleowner"]').screenshot({path:process.env.SHOTS+'/safeguard-390-stale.png'}); }
   await w.click('[data-case="puppetbuys"] .links a'); await w.waitForFunction(()=>/What this shows/.test(document.getElementById('out')?.textContent||''),null,{timeout:60000});
   R.i141.link=/F26: the creator's second wallet buys its tokens/.test(await w.textContent('#out')); await c.close();
   R.i141Fail = R.i141.overflow || !R.i141.link || R.i141.acts.join(' ')!=="lastminute:Gets control/Not needed justbefore:Doesn't help/Doesn't help justbefore:Gets control/Gets control wallet:Doesn't help/Not needed puppetbuys:Gets control, but the money is already gone/Gets control, but the money is already gone endsfirst:Gets control/Gets control staleowner:Doesn't help/Doesn't help" || !/Today: 0\.1\.68: a concern in 5 of 8 cases, but no coins can be taken out.*Next: 0\.2\.0: a concern in 7 of 8 cases\..*Proposed fix \(P-S1\): a concern in 4 of 8 cases\./.test(R.i141.sum) || R.i141.lm!=='Can take out 77.2 coins · overall +27.2 coins' || R.i141.cells.join(' ')!=='market:Sam!,Avi,Noa wallet:Sam,Omer!,Sam puppetbuys:Omer!,Omer!,Omer! lastminute:Avi!,Avi!,Sam justbefore:Avi!,Avi!,Avi! formerowner:Sam,Maya!,Noa staleowner:Sam!,Sam!,Sam! endsfirst:Sam,Maya!,Maya!'; }
 // I13-3: the cycle 78 news link opens the F25 comparison, and both sides end with Sam holding none
 { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i133: '+x.message));
   await w.goto('http://localhost:8128/app/compare.html#staleowner'); await w.waitForFunction(()=>/What this shows/.test(document.getElementById('out').textContent),null,{timeout:60000});
   const t=(await w.textContent('#out')).replace(/\s+/g,' '); R.i133={title:/F25: an owner who gave every token away/.test(t), end:/181 days later, Noa asks for another handover.*OwnerSam.*Sam's tokens0.*OwnerSam.*Sam's tokens0.*Same in both/.test(t)}; await c.close();
   { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i133b: '+x.message));
     await w.goto('http://localhost:8128/guide-supporters.html'); await w.click('a[href="app/compare.html#puppetbuys"]'); await w.waitForFunction(()=>/What this shows/.test(document.getElementById('out')?.textContent||''),null,{timeout:60000});
     const t=(await w.textContent('#out')).replace(/\s+/g,' '); R.i133.puppet=/F26: the creator's second wallet buys its tokens/.test(t) && /OwnerOmer.*OwnerOmer.*Same in both/.test(t) && /\+27\.2/.test(t); await c.close(); }
   R.i133Fail = !R.i133.title || !R.i133.end || !R.i133.puppet; }
 // I12-1: "Where the tokens are" in the supporter app; every figure compared with a direct read from the contract
 { R.i121={}; for (const id of ['healthy','today','silent']) { const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i121 '+id+': '+x.message));
     await w.goto('http://localhost:8128/app/play.html'); await w.click(`[data-id="${id}"]`); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar');
     await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#holdings');
     const shown=await w.$$eval('#holdings .money strong',xs=>xs.map(x=>x.textContent.split('·')[0].trim()));
     const want=await w.evaluate(async()=>{ const { openSession }=await import('./session.js'); const { sb }=await openSession(); const F=(v)=>Number(sb.units.format(v)).toLocaleString('en-US',{maximumFractionDigits:4});
       const sup=await sb.read('totalSupply'), own=await sb.read('owner'), o=await sb.read('balanceOf',[own]), k=await sb.read('balanceOf',[sb.contract]);
       let u=null; try { u=await sb.read('getUnallocatedTokens'); } catch {}
       const cr=sb.accounts[0].address, apart=own.toLowerCase()!==cr.toLowerCase(), c=apart ? await sb.read('balanceOf',[cr]) : 0n;
       return [...(u===null ? [o,k] : [o,k-u,u]), ...(apart ? [c] : []), sup-o-k-c].map(F); });
     if (id==='silent') R.i121.f25=/A former owner is ranked by the balance recorded before they took over/.test(await w.textContent('#f25'));
     R.i121[id]={ok: JSON.stringify(shown)===JSON.stringify(want), shown, want}; await c.close(); }
   R.i121Fail = !R.i121.f25 || ['healthy','today','silent'].some((k)=>!R.i121[k].ok) || R.i121.silent.shown.length!==5; }
 // I11-3: a drained contract (closings moved the tokens to the creator): the supporter app warns before a purchase; and a story's choice of supporter doesn't carry into the next story
 { R.i113={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i113: '+x.message));
   const T=(s)=>s.replace(/\s+/g,' ').trim(); await w.goto('http://localhost:8128/app/play.html');
   R.i113.setup=await w.evaluate(async()=>{ const { SCENARIOS }=await import('./scenarios.js'); const { saveNew, openSession }=await import('./session.js'); const t=(n)=>({$big:(BigInt(n)*10n**18n).toString()});
     saveNew(SCENARIOS.find(x=>x.id==='today').config,'0.1.68'); const S=await openSession(); const out=[];
     for (const a of [{fn:'approveFinishMilestone',args:[0]},{fn:'addMilestone',args:[t(269990),t(1),'Big','d']},{fn:'setMilestoneStatus',args:[1,0]},{fn:'approveFinishMilestone',args:[1]},{fn:'addMilestone',args:[t(1000),t(1),'Small','d']},{fn:'setMilestoneStatus',args:[2,0]}]) out.push((await S.act({...a,label:a.fn})).ok);
     sessionStorage.setItem('flowsol.me','1'); return out.every(Boolean); });
   await w.goto('http://localhost:8128/app/support.html'); await w.waitForSelector('#amt');
   R.i113.short=T(await w.textContent('#short')); await w.fill('#amt','20'); await w.waitForTimeout(200); R.i113.q20=T(await w.textContent('#quote'));
   await w.fill('#amt','10'); await w.waitForTimeout(200); R.i113.q10=T(await w.textContent('#quote')); await w.click('#buy'); await w.waitForTimeout(600);
   R.i113.after=T(await w.textContent('#note')); R.i113.next=T(await w.textContent('.next-step'));
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="today-paused"]'); await w.waitForURL(/support/,{timeout:60000}); await w.waitForSelector('.playbar');
   await w.goto('http://localhost:8128/app/play.html'); await w.click('[data-id="silent"]'); await w.waitForURL(/support/,{timeout:60000}); await w.waitForSelector('.playbar');
   R.i113.who=T(await w.textContent('[aria-checked="true"]')); await c.close();
   R.i113Fail = !R.i113.setup || !/holds only 10 tokens, fewer than the 1,000/.test(R.i113.short) || !/would refuse this purchase. Put in at most 10 coins/.test(R.i113.q20) || !/today's contract never pays them out/.test(R.i113.q10)
     || !/^Done/.test(R.i113.after) || !/holds no tokens, so no purchase can go through/.test(R.i113.next) || R.i113.who!=='Sam'; }
 // I11-2: links from the home page and the supporter guide to the 0.1.68 stories mark the story and focus its button (D37)
 { R.i112={}; const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push('i112: '+x.message));
   for (const pg of ['index.html','guide-supporters.html']) { await w.goto('http://localhost:8128/'+pg);
     const hs=await w.$$eval('a[href*="play.html#"]',xs=>xs.map(x=>x.getAttribute('href')));
     for (const h of hs) { await w.goto('http://localhost:8128/'+h); await w.waitForSelector('.sc article'); const id=h.split('#')[1];
       const g=await w.evaluate(()=>({picked:[...document.querySelectorAll('.sc article.picked')].map(x=>x.dataset.story), focus:document.activeElement?.dataset?.id, st:document.getElementById('st').textContent, bw:getComputedStyle(document.querySelector('.sc article.picked')||document.body).borderTopWidth}));
       R.i112[pg+' '+h]={ok: g.picked.length===1 && g.picked[0]===id && g.focus===id && g.bw==='2px' && /is marked below/.test(g.st), g}; } }
   await w.goto('http://localhost:8128/app/play.html#today'); await w.waitForSelector('.sc article.picked'); await w.keyboard.press('Enter'); await w.waitForURL(/console/,{timeout:60000}); await w.waitForSelector('.playbar');
   R.i112.played=/Today's contract/.test(await w.textContent('#note')); await c.close();
   const n=Object.keys(R.i112).length-1; R.i112Fail = n!==9 || !R.i112.played || Object.entries(R.i112).some(([k,x])=>k!=='played' && !x.ok); R.i112n=n; }
 // I11-1: the live contract's known risks as stories (F3, F16, F19)
 { R.i111={}; for (const [id, want] of [["today-sold", /You hold no tokens.*FINDINGS F3/], ["today-paused", /you are Noa.*still accepts purchases/], ["today-oversized", /can't be closed.*FINDINGS F19/]]) {
     const c=await b.newContext({viewport:{width:390,height:844}}); const w=await c.newPage(); w.on('pageerror',x=>e.push(id+': '+x.message));
     await w.goto('http://localhost:8128/app/play.html'); await w.click(`[data-id="${id}"]`); await w.waitForURL(/console|support/,{timeout:60000}); await w.waitForSelector('.playbar'); await w.waitForTimeout(500);
     const t=((await w.textContent('.kicker'))+' '+(await w.textContent('.next-step'))+' '+(await w.textContent('#note'))).replace(/\s+/g,' '); R.i111[id]={ok: want.test(t), t: t.slice(0,600)}; await c.close(); }
   R.i111Fail = Object.values(R.i111).some((x)=>!x.ok) || !/doesn't hold enough of its own tokens/.test(R.i111["today-oversized"].t); }
 // I2-9: every prepared-project link on the home page and the guides opens a valid project on the right page
 R.pageLinks={}; { const c3=await b.newContext({viewport:{width:1280,height:900}}); const w=await c3.newPage(); w.on('pageerror',x=>e.push('pagelink: '+x.message));
   for (const pg of ['index.html','guide-creators.html','guide-supporters.html','kit.html']) { await w.goto('http://localhost:8128/'+pg); const hs=await w.$$eval('a[href*="open.html#"]',as=>[...new Set(as.map(a=>a.href))]);
     for (const h of hs) { await w.goto('about:blank'); await w.goto(h); await w.waitForSelector('.card'); const go=await w.$('#go'); if(!go){ R.pageLinks[pg+' '+h.slice(-12)]='BROKEN'; continue; } await go.click(); await w.waitForSelector('.playbar'); await w.waitForTimeout(300);
       R.pageLinks[pg+' '+h.slice(-12)]={ page:w.url().split('/').pop(), sub:(await w.textContent('.sub')).slice(0,60), idle:((await w.textContent('body')).match(/It's been (\d+) days? since/)||[])[1]||null }; } }
   const sl=Object.entries(R.pageLinks).find(([k,v])=>k.startsWith('guide-supporters')&&v.idle&&+v.idle>=180); R.silentLinkHandover=null;
   if (sl) { const h=(await (async()=>{ await w.goto('http://localhost:8128/guide-supporters.html'); return w.$$eval('a[href*="open.html#"]',as=>as.map(a=>a.href)); })()).find(x=>x.endsWith(sl[0].split(' ')[1])); await w.goto('about:blank'); await w.goto(h); await w.click('#go'); await w.waitForSelector('#takeover'); await w.click('#takeover'); await w.waitForTimeout(300); const ok=await w.$('dialog[open] #dlg-yes'); if (ok) await ok.click(); await w.waitForTimeout(1500); R.silentLinkHandover=(await w.textContent('.sub')).slice(0,80); }
   await c3.close(); }
 await p.click('#pb-reset'); await p.waitForURL(/app\/$/); R.reset=p.url();
 const m=await ctx.newPage(); await m.setViewportSize({width:390,height:844}); await m.goto('http://localhost:8128/app/play.html'); R.ov=await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth); R.e=e;
 const PL=Object.values(R.pageLinks); const plFail = PL.length<8 || PL.some(v=>v==='BROKEN') || !/run by Sam/.test(R.silentLinkHandover||'');
 const NX={healthy:/project is completed/,silent:/Buying is paused/,oversized:/nobody has backed it yet|No milestone is open/,slowsale:/You back this project/,sockpuppet:/Buying is paused/,selfdeal:/You back this project/,latereturn:/You are Sam, the largest holder/}; R.nextBad=Object.keys(NX).filter(k=>!NX[k].test(R[k].next));
 const NO=R.newOwner; const noFail = !/you are Sam, the new owner/.test(NO.kicker) || !/status: Active/.test(NO.status1) || !/close it to release/.test(NO.afterRestart) || !/were released to you/.test(NO.afterClose) || !/Done: Collected/.test(NO.note) || !/Sam/.test(NO.tl);
 const shelfFail = !R.shelf || R.shelf.count<3 || !R.shelf.backSame || !(R.refusedAfterReload||[]).length;
 const Y=R.say; const sayFail = !/buyCurrentOpenMilestoneTokens\(\) from Noa, paying 5 coins/.test(Y.buyPv) || !/Done: Noa bought for 5 coins/.test(Y.buyNote) || !/Sam isn't the owner/.test(Y.closePv) || !/Not done: Only the project owner/.test(Y.closeNote) || Y.hasRun || !/Done: Time moves forward 14 days/.test(Y.timeNote) || !/Sam closed .* Only the project owner/.test(Y.tl);
 const K=R.kit; const kitFail = K.kept!=='looked for a Pay button' || K.ov || !['30s, never used a wallet','Result: done after a hint','looked for a Pay button','closed but did not collect','Result: done without help','after the baker says it is done'].every(x=>K.sum.includes(x)) || !/Result: \(not marked\) · 0:0[2-3]/.test(K.sum);
 const KB=R.kb; const kbFail = !/you are Sam/.test(KB.start) || !/you are Noa/.test(KB.after) || KB.focus!=='true:Noa' || KB.tabStops!==1 || !/you are Rina/.test(KB.end) || KB.sayFocus!=='run' || !/Done: Time moves forward 2 days/.test(KB.sayNote);
 const fail = R.vsFail || R.stgFail || R.hqvFail || R.i192Fail || R.i191Fail || R.i182Fail || R.i181Fail || R.i173Fail || R.i172Fail || R.i171Fail || R.i162Fail || R.i152Fail || R.i142Fail || R.i141Fail || R.i133Fail || R.i132Fail || R.i131Fail || R.i121Fail || R.i113Fail || R.i112Fail || R.i111Fail || R.i101Fail || R.i92Fail || R.i91Fail || R.cmpLinkFail || R.compareFail || kbFail || kitFail || sayFail || shelfFail || noFail || R.nextBad.length || plFail || R.e.length || R.ov || !/refused/.test(R.oversized.note) || !/Completed/.test(R.healthy.sub) || !/run by Sam/.test(R.silent.sub) || !/run by Tal/.test(R.sockpuppet.sub) || !/\(95\.2%\) were bought by the project owner/.test(R.selfdeal.fine) || !/None of the sold tokens/.test(R.slowsale.fine) || !/✓ The receiver is a valid address.*✗ You hold enough tokens/.test(R.refusedWhy) || !/not performed/.test(R.latereturn.tl) || !/That happened here/.test(R.latereturn.why) || !R.linkSame || !/valid sandbox project/.test(R.badLink);
 console.log(JSON.stringify(R,null,1)); await b.close(); srv.close(); process.exit(fail ? 1 : 0); })();
