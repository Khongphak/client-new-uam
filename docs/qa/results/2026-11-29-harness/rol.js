const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const rel=H.rel;
const B={prod:'http://localhost:4302',demo:'http://localhost:4301'};
const tree=(p)=>p.evaluate(()=>[...document.querySelectorAll('[data-testid^=row-]')].map(e=>({name:e.querySelector('.tr-name')?.textContent.trim(),pad:parseInt(e.style.paddingLeft||'0'),grp:e.classList.contains('grp'),key:e.getAttribute('data-testid')})));
const fmt=(t)=>t.map(r=>`${' '.repeat(Math.round(r.pad/16))}${r.grp?'[G]':'-'}${r.name}`).join(' / ');
const poolNames=(p)=>p.evaluate(()=>[...document.querySelectorAll('[data-testid=pool] .pitem')].map(e=>e.innerText.split('\n')[0].trim()));
(async()=>{ const b=await chromium.launch();
for (const build of ['prod','demo']) {
 const base=B[build];
 for (const [vp,size] of [['desktop1440',{width:1440,height:900}],['phone390',{width:390,height:844}]]) {
  const ctx=await b.newContext({viewport:size}); if(build==='prod') await L.prodMock(ctx); const p=await ctx.newPage();
  await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
  // ---- TC-ROL-001
  await p.goto(base+'/setting/users-setting'); await p.waitForTimeout(1200);
  await p.click('[data-testid=add-role]'); await p.waitForTimeout(1000);
  const stepsVis=await p.locator('p-steps').isVisible(); const progVis=await p.locator('[data-testid=progress]').isVisible();
  const stepTxt=stepsVis?(await p.locator('p-steps').innerText()).replace(/\s+/g,' '):'';
  const progTxt=progVis?(await p.locator('[data-testid=progress]').innerText()).replace(/\s+/g,' '):'';
  const aria=await p.locator('[role=progressbar]').getAttribute('aria-valuenow').catch(()=>null);
  if(vp.startsWith('desktop')) rec(build,vp,'TC-ROL-001','1 Add role -> p-steps 3 steps (desktop)','p-steps shows Role info / Menus & groups / Permissions',`${rel(p)} steps="${stepTxt}" progress-bar-visible=${progVis}`,stepsVis&&/Role info/.test(stepTxt)&&/Menus & groups/.test(stepTxt)&&/Permissions/.test(stepTxt)&&!progVis, await shot(p,`${build}-${vp}-rol001-step1`));
  else rec(build,vp,'TC-ROL-001','1 Add role -> progress bar on phone','progress bar (Step 1 of 3), p-steps hidden',`steps-visible=${stepsVis} progress="${progTxt}" aria-valuenow=${aria}`,!stepsVis&&progVis&&/Step 1 of 3/.test(progTxt), await shot(p,`${build}-${vp}-rol001-step1`));
  // step 3: required empty
  await p.click('[data-testid=next]'); await p.waitForTimeout(500);
  const e1=await p.locator('[data-testid=err-system]').innerText().catch(()=>''), e2=await p.locator('[data-testid=err-name]').innerText().catch(()=>'');
  rec(build,vp,'TC-ROL-001','3 Next with required fields empty','stays on step 1, errors shown',`step-info-visible=${await p.locator('[data-testid=step-info]').isVisible()} err-system="${e1}" err-name="${e2}"`,await p.locator('[data-testid=step-info]').isVisible()&&!!e1&&!!e2, await shot(p,`${build}-${vp}-rol001-errors`));
  // step 2: fill and next, back keeps
  await p.selectOption('[data-testid=role-system]',{index:2}); await p.fill('[data-testid=role-name]','QA Role X'); await p.fill('[data-testid=role-description]','qa desc');
  await p.click('[data-testid=next]'); await p.waitForTimeout(800);
  const onStep2=await p.locator('[data-testid=tree]').isVisible();
  const prog2=progVis||!stepsVis?(await p.locator('[data-testid=progress]').innerText()).replace(/\s+/g,' '):'';
  await p.click('[data-testid=back]'); await p.waitForTimeout(600);
  const sysVal=await p.locator('[data-testid=role-system]').evaluate(e=>e.options[e.selectedIndex].text), nameVal=await p.inputValue('[data-testid=role-name]'), descVal=await p.inputValue('[data-testid=role-description]');
  rec(build,vp,'TC-ROL-001','2 fill + Next -> step 2; Back keeps data',`step 2 tree visible; after Back: Example System B / QA Role X / qa desc`,`step2=${onStep2} ; after Back system="${sysVal}" name="${nameVal}" desc="${descVal}"`,onStep2&&sysVal==='Example System B'&&nameVal==='QA Role X'&&descVal==='qa desc', await shot(p,`${build}-${vp}-rol001-back-kept`));
  await p.click('[data-testid=next]'); await p.waitForTimeout(500); await p.click('[data-testid=next]'); await p.waitForTimeout(500);
  const perm=await p.locator('[data-testid=step-permissions]').isVisible();
  rec(build,vp,'TC-ROL-001','(info) step 3 reachable (content is UAM-ROL-03 placeholder)','step 3 opens',`permissions-placeholder-visible=${perm} text="${perm?(await p.locator('[data-testid=step-permissions]').innerText()).replace(/\s+/g,' ').slice(0,120):''}"`,perm, await shot(p,`${build}-${vp}-rol001-step3`));
  if(!vp.startsWith('desktop')){ await ctx.close(); continue; }
  // ---- TC-ROL-002/003/004 (desktop only)
  await p.click('[data-testid=back]'); await p.waitForTimeout(500);
  const pool0=await poolNames(p); const poolTxt0=await p.locator('[data-testid=pool-text]').innerText();
  const addTo=async(menu,label)=>{ const item=p.locator('[data-testid=pool] .pitem',{hasText:menu}); await item.locator('[data-testid=add-to]').selectOption({label}); await p.waitForTimeout(400); };
  await addTo('Example Screen','Top level');
  let t=await tree(p); const pool1=await poolNames(p);
  rec(build,vp,'TC-ROL-002','1 add menu A (Example Screen) to structure','A in tree; A disabled/hidden in pool',`pool before=[${pool0}] after=[${pool1}] tree=${fmt(t)} pool-text="${await p.locator('[data-testid=pool-text]').innerText()}" (before "${poolTxt0}")`,t.some(r=>r.name==='Example Screen')&&!pool1.includes('Example Screen'), await shot(p,`${build}-${vp}-rol002-added`));
  const aKey=t.find(r=>r.name==='Example Screen').key.replace('row-','');
  await p.click(`[data-testid=opts-${aKey}]`); await p.click('[data-testid=remove]'); await p.waitForTimeout(400);
  t=await tree(p); const pool2=await poolNames(p);
  rec(build,vp,'TC-ROL-002','2 remove A from role -> selectable again','A back in pool',`tree=${fmt(t)||'(empty)'} pool=[${pool2}]`,!t.some(r=>r.name==='Example Screen')&&pool2.includes('Example Screen'), await shot(p,`${build}-${vp}-rol002-removed`));
  // ROL-003: nesting
  await p.click('[data-testid=add-group]'); await p.waitForTimeout(400);
  await p.locator('[data-testid=group-edit] input').fill('G1'); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300);
  t=await tree(p); const g1=t.find(r=>r.name==='G1').key.replace('row-','');
  await p.click(`[data-testid=opts-${g1}]`); await p.waitForTimeout(250); const hasSub1=await p.locator('[data-testid=add-sub]').count(); await p.click('[data-testid=add-sub]'); await p.waitForTimeout(400);
  await p.locator('[data-testid=group-edit] input').fill('G2'); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300);
  t=await tree(p); const g2=t.find(r=>r.name==='G2').key.replace('row-','');
  rec(build,vp,'TC-ROL-003','1 create group then sub group (level 2)','G1 top, G2 nested one level',`add-sub offered on level-1 group=${hasSub1>0}; tree=${fmt(t)}`,hasSub1>0&&t.find(r=>r.name==='G2').pad>t.find(r=>r.name==='G1').pad, await shot(p,`${build}-${vp}-rol003-level2`));
  await p.click(`[data-testid=opts-${g2}]`); await p.waitForTimeout(200); const hasSub2=await p.locator('[data-testid=add-sub]').count();
  rec(build,vp,'TC-ROL-003','2 attempt level-3 group','"Add sub group" not offered on level-2 group (cannot create)',`add-sub on level-2 group count=${hasSub2}; options="${(await p.locator('.pop').innerText()).replace(/\s+/g,' | ')}"`,hasSub2===0, await shot(p,`${build}-${vp}-rol003-no-level3`));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // can a group be moved into a level-2 group (would be level 3)? check Move to destinations of a new top-level group G3
  await p.click('[data-testid=add-group]'); await p.waitForTimeout(400); await p.locator('[data-testid=group-edit] input').fill('G3'); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300);
  t=await tree(p); const g3=t.find(r=>r.name==='G3').key.replace('row-',''); await p.click(`[data-testid=opts-${g3}]`); await p.waitForTimeout(200);
  const dests=await p.locator('[data-testid=move-to]').allInnerTexts();
  rec(build,vp,'TC-ROL-003','2b Move-to destinations for a group never include a level-2 group','G3 can move into G1 at most (not G2, would be level 3)',`G3 move-to destinations=[${dests}]`,!dests.some(d=>/G2/.test(d)), await shot(p,`${build}-${vp}-rol003-g3-dests`));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // icon
  await p.click(`[data-testid=opts-${g1}]`); await p.locator('.pop-i',{hasText:'Rename or change icon'}).click(); await p.waitForTimeout(400);
  const nIc=await p.locator('[data-testid=group-edit] [role=radio]').count(); let sel='';
  if(nIc>0){ await p.locator('[data-testid=group-edit] [role=radio]').nth(1).click(); await p.waitForTimeout(300); sel=await p.locator('[data-testid=group-edit] [role=radio][aria-checked=true]').getAttribute('aria-label'); }
  rec(build,vp,'TC-ROL-003','3 set group icon from app icon picker','icon radio options shown; choosing one marks it selected',`icon options=${nIc} selected="${sel}"`,nIc>0&&!!sel, await shot(p,`${build}-${vp}-rol003-icon`));
  await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300);
  // ROL-004: clean slate by reload of structure: delete groups G2,G3; keep G1
  for (const nm of ['G3','G2']) { t=await tree(p); const k=t.find(r=>r.name===nm).key.replace('row-',''); await p.click(`[data-testid=opts-${k}]`); await p.locator('.pop-i',{hasText:'Delete group'}).click(); await p.waitForTimeout(200); await p.click('[data-testid=confirm-delete]'); await p.waitForTimeout(300); }
  t=await tree(p);
  await addTo('Example Screen','Top level'); await addTo('Report Screen','Top level'); t=await tree(p);
  // 1 drag menu into group
  const rowOf=(name)=>p.locator('[data-testid^=row-]',{hasText:name}).first();
  const gb=await rowOf('G1').boundingBox(); await rowOf('Example Screen').dragTo(rowOf('G1'),{targetPosition:{x:gb.width/2,y:gb.height-5}}); await p.waitForTimeout(500); t=await tree(p);
  const exPad=t.find(r=>r.name==='Example Screen')?.pad, g1Pad=t.find(r=>r.name==='G1')?.pad;
  rec(build,vp,'TC-ROL-004','1 drag menu into group','Example Screen is under G1 (indented deeper than G1)',`tree=${fmt(t)}`,exPad>g1Pad, await shot(p,`${build}-${vp}-rol004-drag-into-group`));
  // 2 move up/down: Report Screen & G1 are siblings at top
  t=await tree(p); const orderBefore=t.filter(r=>r.pad===Math.min(...t.map(x=>x.pad))).map(r=>r.name);
  const repKey=t.find(r=>r.name==='Report Screen').key.replace('row-','');
  const movingDown=orderBefore.indexOf('Report Screen')<orderBefore.length-1;
  await p.click(`[data-testid=opts-${repKey}]`); await p.click(movingDown?'[data-testid=move-down]':'[data-testid=move-up]'); await p.waitForTimeout(400);
  t=await tree(p); const orderAfter=t.filter(r=>r.pad===Math.min(...t.map(x=>x.pad))).map(r=>r.name);
  rec(build,vp,'TC-ROL-004','2 Move up/down button changes order',`order changes (${movingDown?'down':'up'})`,`top-level order before=[${orderBefore}] after=[${orderAfter}]`,JSON.stringify(orderBefore)!==JSON.stringify(orderAfter), await shot(p,`${build}-${vp}-rol004-move`));
  // 3 Move to via keyboard
  const exKey=t.find(r=>r.name==='Example Screen').key.replace('row-',''); 
  // first move Example Screen to top level via menu to prove 'Move to' list works both ways, then back into G1 by keyboard
  await p.click(`[data-testid=opts-${exKey}]`); await p.waitForTimeout(250); const dd=await p.locator('[data-testid=move-to]').allInnerTexts(); await p.keyboard.press('Escape');
  t=await tree(p); const repKey2=t.find(r=>r.name==='Report Screen').key.replace('row-','');
  await p.focus(`[data-testid=opts-${repKey2}]`); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  const moveItems=p.locator('[data-testid=move-to]'); const nm=await moveItems.count(); const labels=await moveItems.allInnerTexts();
  let kb='n/a'; if(nm>0){ const idx=labels.findIndex(l=>/G1/.test(l)); await moveItems.nth(Math.max(idx,0)).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400); kb='ok'; }
  t=await tree(p); const rp=t.find(r=>r.name==='Report Screen'); const g1p=t.find(r=>r.name==='G1').pad;
  rec(build,vp,'TC-ROL-004','3 ⋯ -> Move to... group via keyboard (no drag)','Report Screen moves into G1',`Example Screen move-to options=[${dd}]; used keyboard Enter on ⋯ then on "${labels[Math.max(labels.findIndex(l=>/G1/.test(l)),0)]}"; tree=${fmt(t)}`,kb==='ok'&&rp.pad>g1p, await shot(p,`${build}-${vp}-rol004-moveto`));
  // 4 drop menu at top level (end zone)
  t=await tree(p); await rowOf('Report Screen').dragTo(p.locator('[data-testid=end-zone]')); await p.waitForTimeout(500); t=await tree(p);
  const rp2=t.find(r=>r.name==='Report Screen'); const minPad=Math.min(...t.map(x=>x.pad));
  rec(build,vp,'TC-ROL-004','4 drop menu at top level (end zone)','Report Screen at top level (pad = min)',`tree=${fmt(t)}`,rp2.pad===minPad&&!rp2.grp, await shot(p,`${build}-${vp}-rol004-toplevel`));
  await ctx.close();
 }
}
await b.close(); save();})();
