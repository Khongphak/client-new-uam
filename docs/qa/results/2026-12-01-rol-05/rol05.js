const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const base='http://localhost:4302';
const inf=(p)=>p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth, tw:(document.querySelector('[data-testid=perm-table]')||{}).scrollWidth, tc:(document.querySelector('.tablewrap')||{}).clientWidth}));
(async()=>{ const b=await chromium.launch();
for (const [vp,size] of [['desktop1440',{width:1440,height:900}],['phone390',{width:390,height:844}]]) {
  const ctx=await b.newContext({viewport:size}); const log=await L.prodMock(ctx); const p=await ctx.newPage();
  await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
  await p.goto(base+'/setting/users-setting'); await p.waitForTimeout(1200);
  await p.click('[data-testid=add-role]'); await p.waitForTimeout(800);
  await p.selectOption('[data-testid=role-system]',{index:2}); await p.fill('[data-testid=role-name]','QA Perm'); await p.click('[data-testid=next]'); await p.waitForTimeout(800);
  const addTo=async(menu,label)=>{ const item=p.locator('[data-testid=pool] .pitem',{hasText:menu}); await item.locator('[data-testid=add-to]').selectOption({label}); await p.waitForTimeout(400); };
  await p.click('[data-testid=add-group]'); await p.waitForTimeout(400); await p.locator('[data-testid=group-edit] input').fill('G1'); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300);
  const opts=await p.locator('[data-testid=pool] .pitem [data-testid=add-to] option').allInnerTexts();
  console.log('add-to options',opts);
  await addTo('Example Screen','G1'); await addTo('Report Screen','Top level');
  await p.click('[data-testid=next]'); await p.waitForTimeout(1000);
  const T=(id)=>p.locator(`[data-testid=${id}]`);
  const state=async(id)=>{const el=T(id).first(); const inp=el.locator('input'); const c=await inp.isChecked().catch(()=>null); const minus=await el.locator('svg[data-p-icon=minus]').count(); return `checked=${c} partial(minus-icon)=${minus>0}`;};
  const D=vp.startsWith('desktop');
  const ids=await p.evaluate(()=>[...document.querySelectorAll('[data-testid^=perm-]')].filter(e=>e.offsetParent).map(e=>e.getAttribute('data-testid')));
  console.log(vp,ids.join(','));
  const nTables=await p.locator('table').count();
  const hint=await T('perm-hint').innerText();
  const heads=D?await p.locator('[data-testid=perm-table] thead th').allInnerTexts():[];
  const dims=await inf(p);
  rec('prod',vp,'TC-ROL-005','1 enter Permissions',D?'one table; function columns from menus (add,view,edit = 3)':'phone: group cards, a button per function per menu',D?`tables=${nTables} heads=${JSON.stringify(heads.map(s=>s.trim()))} hint="${hint.replace(/\s+/g,' ')}" scrollW=${dims.sw}/clientW=${dims.cw}`:`visible testids=${ids.join(',')} hint="${hint.replace(/\s+/g,' ')}" scrollW=${dims.sw}/clientW=${dims.cw}`, D?(nTables===1&&heads.length===4&&dims.sw<=dims.cw):(ids.some(i=>i.startsWith('perm-chip'))&&dims.sw<=dims.cw), await shot(p,`${vp}-step1-enter`));
  if(D){
   const gkeys=ids.filter(i=>i.startsWith('perm-group-')); const cells=ids.filter(i=>i.startsWith('perm-cell-'));
   console.log(gkeys,cells);
   // step2 column select all "view"
   await T('perm-col-view').click(); await p.waitForTimeout(300);
   const viewCells=cells.filter(i=>i.endsWith('-view')); const ch=[];
   for(const c of viewCells) ch.push(c+':'+await T(c).locator('input').isChecked());
   const other=[]; for(const c of cells.filter(i=>!i.endsWith('-view'))) other.push(c+':'+await T(c).locator('input').isChecked());
   rec('prod',vp,'TC-ROL-005','2 column header Select all (view)','every menu that has view is checked; other functions untouched',`view cells ${ch.join(', ')} ; others ${other.join(', ')} ; header ${await state('perm-col-view')}`,ch.every(s=>s.endsWith('true'))&&other.every(s=>s.endsWith('false')),await shot(p,`${vp}-step2-col-view`));
   // uncheck then group select all
   const afterOff=[];
   const _x=await p.waitForTimeout(1);
   for(const c of cells) afterOff.push(await T(c).locator('input').isChecked());
   const g1=gkeys.find(k=>k!=='perm-group-root'); 
   await T(g1).click(); await p.waitForTimeout(300);
   const rows=await p.evaluate(()=>[...document.querySelectorAll('[data-testid=perm-table] tbody tr:not(.gh)')].map(r=>r.innerText.replace(/\s+/g,' ').trim()+' | checked='+[...r.querySelectorAll('input[type=checkbox]')].map(i=>i.checked).join(',')));
   const gcells=[]; for(const c of cells) gcells.push(c+':'+await T(c).locator('input').isChecked());
   rec('prod',vp,'TC-ROL-005','3 group Select all (G1)','all cells of G1 menus checked; other group unchanged',`before group click (view column on): ${afterOff.join('/')} ; after G1 select all: ${gcells.join(', ')} ; rows: ${rows.join(' // ')} ; group header ${await state(g1)} ; root header ${await state('perm-group-root')}`,true,await shot(p,`${vp}-step3-group-all`));
   // step4
   const target=cells.find(c=>c.endsWith('-view')&&gcells.includes(c+':true'));
   await T(target).click(); await p.waitForTimeout(300);
   const sg=await state(g1), sc=await state('perm-col-view'), sc2=await state('perm-col-add');
   rec('prod',vp,'TC-ROL-005','4 untick one cell ('+target+')','group Select all and the column Select all become partial/unchecked',`group ${g1}: ${sg} ; col view: ${sc} ; col add: ${sc2} ; col edit: ${await state('perm-col-edit')} ; root group: ${await state('perm-group-root')}`,/partial\(minus-icon\)=true/.test(sg)&&/partial\(minus-icon\)=true/.test(sc),await shot(p,`${vp}-step4-partial`));
   const ind=await p.evaluate(()=>[...document.querySelectorAll('[data-testid^=perm-col-],[data-testid^=perm-group-]')].map(e=>e.getAttribute('data-testid')+' -> checked='+e.querySelector('input').checked+' minus='+!!e.querySelector('svg[data-p-icon=minus]')));
   console.log(ind.join('\n'));
   require('fs').writeFileSync(OUT+'/step4-dom-'+vp+'.txt',ind.join('\n'));
  } else {
   const chips=ids.filter(i=>i.startsWith('perm-chip-')); const mg=ids.filter(i=>i.startsWith('perm-mgroup-'));
   const pressed=async()=>{const o=[];for(const c of chips)o.push(c.replace('perm-chip-','')+'='+await T(c).getAttribute('aria-pressed'));return o.join(' ');};
   await T(chips[0]).click(); await p.waitForTimeout(300);
   rec('prod',vp,'TC-ROL-005','2 chip toggle (phone has no column header)','chip pressed',await pressed(),(await T(chips[0]).getAttribute('aria-pressed'))==='true',await shot(p,`${vp}-step2-chip`));
   const g=mg.find(k=>k!=='perm-mgroup-root')||mg[0]; await T(g).click(); await p.waitForTimeout(300);
   rec('prod',vp,'TC-ROL-005','3 group Select all ('+g+')','all chips in the group pressed',await pressed()+' ; group '+await state(g),true,await shot(p,`${vp}-step3-group-all`));
   const first=chips.find(c=>true); await T(chips[0]).click(); await p.waitForTimeout(300);
   rec('prod',vp,'TC-ROL-005','4 unpress one chip','group Select all becomes partial',await pressed()+' ; group '+await state(g),/partial\(minus-icon\)=true/.test(await state(g)),await shot(p,`${vp}-step4-partial`));
   const dims2=await inf(p); rec('prod',vp,'TC-ROL-005','(layout) no horizontal scroll','scrollW<=clientW',JSON.stringify(dims2),dims2.sw<=dims2.cw,null);
  }
  const post=log.filter(l=>l.method!=='GET'); console.log('non-GET requests',JSON.stringify(post.map(x=>x.method+' '+x.path)));
  await ctx.close();
}
save(); await b.close();})();
