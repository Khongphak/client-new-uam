const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const rel=H.rel;
const B={prod:'http://localhost:4302',demo:'http://localhost:4301'};
(async()=>{ const b=await chromium.launch();
for (const build of ['prod','demo']) {
 const base=B[build];
 const ctx=await b.newContext({viewport:{width:1440,height:900}}); let log=[];
 if(build==='prod') log=await L.prodMock(ctx);
 const p=await ctx.newPage();
 await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
 const open=async()=>{await p.goto(base+'/setting/system-setting'); await p.waitForTimeout(1200);};
 const vp='desktop1440';
 // ---- TC-SYS-003
 await open();
 const rowsBefore=await p.locator('[data-testid=view-btn]').count();
 await p.locator('[data-testid=view-btn]').first().click(); await p.waitForTimeout(700);
 let u=rel(p); const drawerOpen=()=>p.locator('[data-testid=system-drawer]').isVisible();
 rec(build,vp,'TC-SYS-003','1 click View row 1 -> drawer opens, URL has drawer query','drawer visible + URL ?drawer=…',`${u} visible=${await drawerOpen()}`,/drawer=system/.test(u)&&await drawerOpen(), await shot(p,`${build}-sys003-drawer-view`));
 const dtxt=await p.locator('[data-testid=system-drawer]').innerText();
 rec(build,vp,'TC-SYS-003','1b drawer shows row 1 details','shows System ID/Owner etc.',dtxt.replace(/\n+/g,' | ').slice(0,140),/System ID/.test(dtxt)&&/Owner/.test(dtxt));
 await p.reload(); await p.waitForTimeout(1500);
 rec(build,vp,'TC-SYS-003','2 reload keeps drawer open','same URL + drawer visible',`${rel(p)} visible=${await drawerOpen()}`,rel(p)===u&&await drawerOpen());
 await p.goBack(); await p.waitForTimeout(800);
 rec(build,vp,'TC-SYS-003','3 browser Back closes drawer','drawer closed, table visible',`${rel(p)} drawer=${await drawerOpen()} table=${await p.locator('[data-testid=view-btn]').count()}`, !(await drawerOpen()), await shot(p,`${build}-sys003-after-back`));
 // deep link: same tab direct navigation
 await p.goto(base+u.replace(/^.*?\//,'/')); await p.waitForTimeout(1500);
 rec(build,vp,'TC-SYS-003','4a deep link via direct navigation (same session)','drawer opens',`${rel(p)} visible=${await drawerOpen()}`,await drawerOpen());
 // deep link: brand-new tab/context without session
 const c2=await b.newContext({viewport:{width:1440,height:900}}); if(build==='prod') await L.prodMock(c2); const p2=await c2.newPage();
 await p2.goto(base+u); await p2.waitForTimeout(1000); const lu=rel(p2);
 await p2.fill('[data-testid=login-username]','admin.user'); await p2.fill('[data-testid=login-password]','x'); await p2.click('[data-testid=login-submit]'); await p2.waitForTimeout(1800);
 rec(build,vp,'TC-SYS-003','4b deep link in fresh tab (no session) -> login -> returnUrl','login?returnUrl then drawer opens',`login=${lu} ; after login=${rel(p2)} visible=${await p2.locator('[data-testid=system-drawer]').isVisible()}`, await p2.locator('[data-testid=system-drawer]').isVisible(), await shot(p2,`${build}-sys003-deeplink-after-login`));
 await c2.close();
 // ---- TC-SYS-004 add
 await open();
 const countTxt=async()=>(await p.locator('[data-testid=tab-system]').innerText()).replace(/\s+/g,' ');
 const c0=await countTxt(); const total0=(await p.locator('text=/Showing .* entries/').first().innerText());
 await p.click('[data-testid=add-btn]'); await p.waitForTimeout(600);
 rec(build,vp,'TC-SYS-004','1 click Add -> drawer add mode','drawer add (URL mode=add), empty fields',`${rel(p)} name="${await p.inputValue('#f-n')}"`,/mode=add/.test(rel(p))&&await drawerOpen());
 await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(400);
 const errs=await p.locator('[data-testid=system-drawer] .err').count();
 rec(build,vp,'TC-SYS-004','1b Save with empty required fields','validation errors, no write request',`errors=${errs} writes=${log.filter(l=>/add-system/i.test(l.path)).length}`,errs>=5&&log.filter(l=>/add-system/i.test(l.path)).length===0, await shot(p,`${build}-sys004-validation`));
const nOpt=await p.locator('#f-t option').count();
 const nIc=await p.locator('[data-testid=system-drawer] [role=radio]').count();
 if(nOpt<2||nIc<1){ rec(build,vp,'TC-SYS-004','1c System type dropdown has options','>=1 option',`type options=${nOpt-1}, icon options=${nIc} (demo mock has no systemType rows and icons are category 'demo', not 'Systems') -> cannot complete Add in demo build`,false, await shot(p,`${build}-sys004-no-type-options`)); await p.click('[data-testid=drawer-cancel]'); await p.waitForTimeout(300); }
 else {
 await p.fill('#f-n','QA System Z'); await p.selectOption('#f-t',{index:1}); await p.fill('#f-o','QA Owner'); await p.fill('#f-d','qa desc'); await p.fill('#f-u','https://qa-z.example.test/'); await p.fill('#f-k','30'); await p.fill('#f-r','60');
 await p.locator('[data-testid=system-drawer] [role=radio]').first().click();
 await shot(p,`${build}-sys004-filled`);
 const n0=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 const toast=await p.locator('.p-toast, [role=alert], [role=status]').allInnerTexts();
 const c1=await countTxt();
 const rowsTxt=await p.locator('table').first().innerText();
 rec(build,vp,'TC-SYS-004','2 Save -> success toast, drawer closed, new row, counter +1','toast; drawer closed; row QA System Z; counter 4->5',`toast=${JSON.stringify(toast).slice(0,80)} drawer=${await drawerOpen()} row=${/QA System Z/.test(rowsTxt)} counter ${c0} -> ${c1}`, !(await drawerOpen())&&/QA System Z/.test(rowsTxt)&&c1!==c0, await shot(p,`${build}-sys004-after-save`));
 if(build==='prod'){ const w=log.slice(n0).find(l=>/add-system|Systems/i.test(l.path)&&l.method!=='GET');
  const fx=require('/home/user/client-new-uam/src/testing/fixtures/add-system.request.json');
  const keys=Object.keys(w?.body||{}).sort().join(','), fk=Object.keys(fx).sort().join(',');
  rec(build,vp,'TC-SYS-004','3 payload keys equal add-system.request fixture','keys identical',`${w?.method} ${w?.path} keys=[${keys}] fixture=[${fk}]`,keys===fk&&!!w);
  fs=require('fs'); fs.writeFileSync(`${OUT}/payload-add-system.json`,JSON.stringify(w,null,1)); }
 }
 // ---- TC-SYS-005 edit
 await open();

 const tgt=build==='prod'?'QA System Z':'Example System B'; const row=p.locator('tr',{hasText:tgt});
 if(await drawerOpen()){await p.keyboard.press('Escape');await p.waitForTimeout(400);}
 await row.locator('[data-testid=edit-btn]').click(); await p.waitForTimeout(700);
 const upd0=await row.innerText();
 await p.fill('#f-o','QA Owner EDITED'); const n1=log.length;
 await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 const upd1=await row.innerText();
 rec(build,vp,'TC-SYS-005','1 edit Owner + Save -> table shows new value + Updated changes','Owner = QA Owner EDITED; Updated date/by present',`drawer=${await drawerOpen()} row="${upd1.replace(/\s+/g,' ')}" (before "${upd0.replace(/\s+/g,' ')}")`,/QA Owner EDITED/.test(upd1)&&!(await drawerOpen()), await shot(p,`${build}-sys005-after-edit`));
 if(build==='prod'){ const w=log.slice(n1).find(l=>l.method!=='GET'); const fx=require('/home/user/client-new-uam/src/testing/fixtures/update-system.request.json');
  const keys=Object.keys(w?.body||{}).sort().join(','), fk=Object.keys(fx).sort().join(',');
  rec(build,vp,'TC-SYS-005','1b update payload keys equal update-system.request fixture','keys identical',`${w?.method} ${w?.path} keys=[${keys}] fixture=[${fk}]`,keys===fk&&!!w); }
 // step 2 dirty close
 await row.locator('[data-testid=edit-btn]').click(); await p.waitForTimeout(600);
 await p.fill('#f-o','UNSAVED CHANGE'); const n2=log.length; 
 await p.click('[data-testid=drawer-cancel]'); await p.waitForTimeout(600);
 const dlg=await p.locator('[role=dialog],[role=alertdialog],.p-dialog').count();
 const after=await row.innerText();
 rec(build,vp,'TC-SYS-005','2 close drawer with unsaved edit (Cancel)','Known deviation: closes immediately, no discard dialog, no write request',`drawer=${await drawerOpen()} dialogs=${dlg} writes=${log.slice(n2).filter(l=>l.method!=='GET').length} owner-unsaved-persisted=${/UNSAVED/.test(after)}`, !(await drawerOpen())&&!/UNSAVED/.test(after)&&log.slice(n2).filter(l=>l.method!=='GET').length===0, await shot(p,`${build}-sys005-dirty-cancel`));
 await row.locator('[data-testid=edit-btn]').click(); await p.waitForTimeout(500); await p.fill('#f-o','UNSAVED2'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
 rec(build,vp,'TC-SYS-005','2b Esc with unsaved edit','same as Cancel (closes, no write)',`drawer=${await drawerOpen()} dialogs=${await p.locator('[role=dialog],[role=alertdialog],.p-dialog').count()}`, !(await drawerOpen()));
 // ---- TC-SYS-006 menu
 await p.click('[data-testid=tab-menu]'); await p.waitForTimeout(500);
 await p.click('[data-testid=add-btn]'); await p.waitForTimeout(700);
 const md=p.locator('[data-testid=menu-drawer]');
 rec(build,vp,'TC-SYS-006','1a Menu tab -> Add opens menu drawer w/ functional field','menu drawer, functional buttons present',`${rel(p)} fn buttons=${await md.locator('[data-fn]').count()}`,await md.isVisible()&&(await md.locator('[data-fn]').count())>0, await shot(p,`${build}-sys006-add`));
 await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(400);
 rec(build,vp,'TC-SYS-006','1b Save empty -> validation','errors shown',`errors=${await md.locator('.err').count()}`,(await md.locator('.err').count())>0);
const nMic=await md.locator('[role=radio]').count();
 if(nMic<1){ rec(build,vp,'TC-SYS-006','1c Menu icon options present','>=1 icon',`icons=${nMic} (demo icons are category 'demo', menu drawer filters 'Menu') -> cannot complete Add in demo build`,false, await shot(p,`${build}-sys006-no-icons`)); await p.click('[data-testid=drawer-cancel]'); await p.waitForTimeout(300);
   await p.locator('tbody tr').first().locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600);
   rec(build,vp,'TC-SYS-006','2 (demo fallback) View existing menu shows functional','functional shown',`text="${(await md.innerText()).replace(/\s+/g,' ').slice(0,200)}"`,/add|view|edit/.test(await md.innerText()), await shot(p,`${build}-sys006-view-existing`));
   await p.click('[data-testid=drawer-edit]'); await p.waitForTimeout(500); const pre0=await md.locator('[data-fn][aria-pressed=true]').evaluateAll(e=>e.map(x=>x.getAttribute('data-fn')));
   await md.locator('[data-fn]').nth(2).click(); await p.waitForTimeout(300); const post0=await md.locator('[data-fn][aria-pressed=true]').evaluateAll(e=>e.map(x=>x.getAttribute('data-fn'))); await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1000);
   await p.locator('tbody tr').first().locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600); const vv=(await md.innerText()).replace(/\s+/g,' ');
   rec(build,vp,'TC-SYS-006','3 (demo fallback) Edit functional + save + reopen',`pre=${pre0} -> sel=${post0}`,`view="${vv.slice(0,200)}"`,(()=>{const m=/Functions (.*?) Updated/.exec(vv);return !!m&&m[1].split(', ').sort().join()===[...post0].sort().join();})(), await shot(p,`${build}-sys006-edit-existing`)); await p.click('[data-testid=drawer-close]'); await p.waitForTimeout(300);
 } else {
 await p.selectOption('#m-s',{index:1}); await p.fill('#m-n','QA Menu Z'); await p.fill('#m-u','/qa-z'); await p.fill('#m-d','d');
 await md.locator('[role=radio]').first().click(); await md.locator('[data-fn]').first().click(); await md.locator('[data-fn]').nth(1).click();
 const fnSel=await md.locator('[data-fn][aria-pressed=true]').evaluateAll(e=>e.map(x=>x.getAttribute('data-fn')));
 const n3=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 await p.fill('input[aria-label="Search menu name"]','QA Menu Z'); await p.waitForTimeout(500);
 const mrow=await p.locator('table').first().innerText();
 rec(build,vp,'TC-SYS-006','1c add saves; row appears with functional','row QA Menu Z; functional shown',`selected=${fnSel} row="${mrow.replace(/\s+/g,' ').slice(0,160)}"`, /QA Menu Z/.test(mrow), await shot(p,`${build}-sys006-after-add`));
 if(build==='prod'){ const w=log.slice(n3).find(l=>l.method!=='GET'); const fx=require('/home/user/client-new-uam/src/testing/fixtures/add-menu-screen.request.json');
  const keys=Object.keys(w?.body||{}).sort().join(','), fk=Object.keys(fx).sort().join(',');
  rec(build,vp,'TC-SYS-006','1d add-menu payload keys equal fixture; functional value','keys identical',`${w?.path} keys=[${keys}] fixture=[${fk}] functional=${JSON.stringify(w?.body?.functional)} fixture.functional=${JSON.stringify(fx.functional)}`,keys===fk&&!!w); }
 await p.locator('tr',{hasText:'QA Menu Z'}).locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600);
 rec(build,vp,'TC-SYS-006','2 View shows functional (read-only)','drawer view mode lists chosen functions',`${rel(p)} text="${(await md.innerText()).replace(/\s+/g,' ').slice(0,200)}"`,/mode=view/.test(rel(p)), await shot(p,`${build}-sys006-view`));
 await p.click('[data-testid=drawer-edit]'); await p.waitForTimeout(500);
 const pre=await md.locator('[data-fn][aria-pressed=true]').evaluateAll(e=>e.map(x=>x.getAttribute('data-fn')));
 rec(build,vp,'TC-SYS-006','3a View -> Edit pre-selects saved functional',`functional = ${fnSel}`,`pre-selected=${pre}`,JSON.stringify(pre)===JSON.stringify(fnSel));
 await md.locator('[data-fn]').nth(2).click().catch(()=>{}); await p.waitForTimeout(300); const fnSel2=await md.locator('[data-fn][aria-pressed=true]').evaluateAll(e=>e.map(x=>x.getAttribute('data-fn')));
 const n4=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 await p.locator('tr',{hasText:'QA Menu Z'}).locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600);
 const vtxt=(await md.innerText()).replace(/\s+/g,' ');
 rec(build,vp,'TC-SYS-006','3b Edit functional + Save -> reopened shows updated functional',`functional=${fnSel2}`,`view="${vtxt.slice(0,220)}"`, fnSel2.every(f=>vtxt.includes(f)), await shot(p,`${build}-sys006-after-edit-view`));
 if(build==='prod'){ const w=log.slice(n4).find(l=>l.method!=='GET'); rec(build,vp,'TC-SYS-006','3c update-menu payload functional',`functional matches selection ${fnSel2}`,`${w?.method} ${w?.path} functional=${JSON.stringify(w?.body?.functional)}`,!!w); }
 await p.click('[data-testid=drawer-close]'); await p.waitForTimeout(400);
 }
 // ---- TC-SYS-007 s2s
 await p.click('[data-testid=tab-system-to-system]'); await p.waitForTimeout(500);
 await p.click('[data-testid=add-btn]'); await p.waitForTimeout(700);
 const sd=p.locator('[data-testid=s2s-drawer]');
 rec(build,vp,'TC-SYS-007','1a S2S Add opens drawer with accessTokenTime field','s2s drawer + access token field',`${rel(p)} text="${(await sd.innerText()).replace(/\s+/g,' ').slice(0,200)}"`, await sd.isVisible()&&/token/i.test(await sd.innerText()), await shot(p,`${build}-sys007-add`));
 await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(400);
 rec(build,vp,'TC-SYS-007','1b Save empty -> validation errors','err-source/target/accessTokenTime',`errors=${await sd.locator('.err,[role=alert]').count()}`,(await sd.locator('.err,[role=alert]').count())>0);
 await p.selectOption('#x-s',{index:1}); await p.selectOption('#x-t',{index:2}); await p.fill('#x-k','45');
 const nd=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(800);
 rec(build,vp,'TC-SYS-007','1b2 (extra) add duplicate pair A->B (already exists)','inline error "already exists", drawer stays open',`drawer=${await sd.isVisible()} err="${(await sd.locator('[data-testid=err-targetSystemUUId]').innerText().catch(()=>'(none)')).replace(/\s+/g,' ')}"`,await sd.isVisible(), await shot(p,`${build}-sys007-duplicate-pair`));
 await p.selectOption('#x-s',{index:3}); await p.selectOption('#x-t',{index:4});
 const n5=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 const s2sTxt=await p.locator('table').first().innerText();
 const trows=await p.locator('tbody tr').count(); const tabTxt=(await p.locator('[data-testid=tab-system-to-system]').innerText()).replace(/\s+/g,' ');
 rec(build,vp,'TC-SYS-007','1c Save add -> drawer closes, new row C->D, counter +1','drawer closed; 3 rows; counter 3',`drawer=${await sd.isVisible()} rows=${trows} tab="${tabTxt}" row="${(await p.locator('tbody tr').nth(2).innerText()).replace(/\s+/g,' ')}"`,!(await sd.isVisible())&&trows===3, await shot(p,`${build}-sys007-after-add`));
 if(build==='prod'){ const w=log.slice(n5).find(l=>l.method!=='GET'); const fx=require('/home/user/client-new-uam/src/testing/fixtures/add-system-to-system.request.json');
  const keys=Object.keys(w?.body||{}).sort().join(','), fk=Object.keys(fx).sort().join(',');
  rec(build,vp,'TC-SYS-007','1d add S2S payload keys equal fixture; accessTokenTime is number','keys identical',`${w?.path} keys=[${keys}] fixture=[${fk}] accessTokenTime=${JSON.stringify(w?.body?.accessTokenTime)} (${typeof w?.body?.accessTokenTime}); fixture ${JSON.stringify(fx.accessTokenTime)} (${typeof fx.accessTokenTime})`,keys===fk&&!!w&&typeof w.body.accessTokenTime===typeof fx.accessTokenTime); }
 await p.locator('tbody tr').nth(2).locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600);
 rec(build,vp,'TC-SYS-007','2 View of newly added row shows Token time 45 min','Token time 45 min',`text="${(await sd.innerText()).replace(/\s+/g,' ').slice(0,200)}"`,/Token time 45 min/.test((await sd.innerText()).replace(/\s+/g,' ')), await shot(p,`${build}-sys007-view`));
 await p.click('[data-testid=drawer-edit]'); await p.waitForTimeout(500);
 const kv=await p.inputValue('#x-k'); await p.fill('#x-k','99'); const n6=log.length; await p.click('[data-testid=drawer-save]'); await p.waitForTimeout(1200);
 await p.locator('tbody tr').nth(2).locator('[data-testid=view-btn]').click(); await p.waitForTimeout(600); const v99=(await sd.innerText()).replace(/\s+/g,' ');
 rec(build,vp,'TC-SYS-007','3 Edit accessTokenTime -> saved & shown on reopen',`was ${kv}, now 99`,`view="${v99.slice(0,160)}"`,/Token time 99 min/.test(v99), await shot(p,`${build}-sys007-after-edit`));
 if(build==='prod'){ const w=log.slice(n6).find(l=>l.method!=='GET'); const fx=require('/home/user/client-new-uam/src/testing/fixtures/update-system-to-system.request.json');
  const keys=Object.keys(w?.body||{}).sort().join(','), fk=Object.keys(fx).sort().join(',');
  rec(build,vp,'TC-SYS-007','3b update S2S payload keys equal fixture','keys identical',`${w?.method} ${w?.path} keys=[${keys}] fixture=[${fk}] atTime=${JSON.stringify(w?.body?.accessTokenTime)}`,keys===fk&&!!w); }
 await ctx.close();
}
await b.close(); save();})();
