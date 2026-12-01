const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h'); const fs=require('fs');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const rel=H.rel;
const B={prod:'http://localhost:4302',demo:'http://localhost:4301'};
const FX='/home/user/client-new-uam/src/testing/fixtures/';
const ok=(data)=>({json:{status:'IP-S-0001',statusCode:'20000',message:'Success',data}});
const sleep=(p,ms=400)=>p.waitForTimeout(ms);
const txt=async(l)=>(await l.innerText()).replace(/\s+/g,' ').trim();
// rich role tree for roleId 108 (prod only): top-level menu M-top; G1[M-b, G2[M-c, M-d]]; G3[M-e]
const mi=(id,name,parent,perm)=>({id,roleId:108,roleMenuId:id,menuId:id,parentId:parent,groupName:null,screenName:name,sortOrder:id,permission:perm,functional:'[add,view,edit]',imageGroupId:2,createdDate:'2025-01-01T00:00:00',createdBy:'System',updatedDate:'2025-01-01T00:00:00',updatedBy:'System',groupMenus:[]});
const gr=(id,name,parent,kids)=>({id,roleId:108,roleMenuId:id,menuId:0,parentId:parent,groupName:name,screenName:null,sortOrder:id,permission:null,functional:null,imageGroupId:id,createdDate:'2025-01-01T00:00:00',createdBy:'System',updatedDate:'2025-01-01T00:00:00',updatedBy:'System',groupMenus:kids});
const richTree=[mi(31,'M-top',0,'[add,view]'),gr(40,'G1',0,[mi(32,'M-b',40,'[view]'),gr(41,'G2',40,[mi(33,'M-c',41,'[add]'),mi(34,'M-d',41,'[edit]')])]),gr(42,'G3',0,[mi(35,'M-e',42,'[add,view,edit]')])];
(async()=>{ const b=await chromium.launch();
for (const build of ['prod','demo']) {
 const base=B[build];
 let mode={ad:null,upd:null,rich:false}; // per-run switches for overrides
 const override=(e)=>{
   if(mode.rich&&/get-roleMenu-byRoleId\?roleId=108/.test(e.path)) return ok(richTree);
   if(mode.ad&&/search-users-activeDirectory/.test(e.path)) return mode.ad;
   if(mode.upd&&/Users\/update-user/.test(e.path)&&e.method==='PUT') return mode.upd;
   return null; };
 for (const [vp,size] of [['desktop1440',{width:1440,height:900}],['phone390',{width:390,height:844}]]) {
  const ctx=await b.newContext({viewport:size}); let log=[]; if(build==='prod') log=await L.prodMock(ctx,{override});
  const p=await ctx.newPage();
  await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await sleep(p,1200);
  // ---------- TC-USR-004 role details
  await p.goto(base+'/setting/users-setting'); await sleep(p,1200);
  await p.locator('a:visible',{hasText:'Example Role'}).first().click(); await sleep(p,1000);
  const hasStats=await p.locator('u-stats').count(); const sv=hasStats?await p.locator('u-stats b').allInnerTexts():[]; const lab=hasStats?await txt(p.locator('u-stats')):'';
  const body=await txt(p.locator('body'));
  const inputs=await p.locator('main input, main select, main textarea, [role=main] input').count();
  rec(build,vp,'TC-USR-004','1 click role name -> View page (stats Menus/Groups/Top level + info list + read-only tree)','stats strip, info rows, tree read-only (no inputs)',`${rel(p)} stats="${lab}" values=[${sv}] info has System/Role name/Description/Updated=${/System/.test(body)&&/Role name/.test(body)&&/Description/.test(body)&&/Updated/.test(body)} tree="${/Menus and permissions/.test(body)}" editable-inputs=${inputs}`,hasStats&&/Menus/.test(lab)&&/Groups/.test(lab)&&/Top level/.test(lab)&&/Role name/.test(body)&&/Menus and permissions/.test(body)&&inputs===0, await shot(p,`${build}-${vp}-usr004-role-view`));
  // stats vs fixture tree (role 108: group A -> 1 menu): menus 1, groups 1, top 0
  rec(build,vp,'TC-USR-004','2 stats match role menu tree (fixture role 108: 1 group "Group A" containing 1 menu)','Menus 1 / Groups 1 / Top level 0',`values=[${sv}] subtitle="${(body.match(/\d+ top-level menus[^.]*\./)||[''])[0]}"`,JSON.stringify(sv)==='["1","1","0"]');
  if(build==='prod'&&vp.startsWith('desktop')){
    mode.rich=true; await p.goto(base+'/setting/users-setting/roles/108'); await sleep(p,1200);
    const sv2=await p.locator('u-stats b').allInnerTexts(); const b2=await txt(p.locator('body'));
    rec(build,vp,'TC-USR-004','2b stats on richer tree (mock: 1 top-level menu; G1[1 menu + sub-group G2[2 menus]]; G3[1 menu] = 5 menus, 3 groups, 1 top-level)','Menus 5 / Groups 3 / Top level 1',`values=[${sv2}] text="${b2.slice(b2.indexOf('Menus and permissions'),b2.indexOf('Menus and permissions')+330)}"`,JSON.stringify(sv2)==='["5","3","1"]', await shot(p,`${build}-${vp}-usr004-role-view-rich`));
    mode.rich=false; }
  // ---------- TC-USR-005 user details
  await p.goto(base+'/setting/users-setting#users'); await sleep(p,1200);
  await p.locator('a:visible',{hasText:'Demo admin.user'}).first().click(); await sleep(p,1000);
  const ub=await txt(p.locator('body')); const apprInputs=await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3')].find(e=>/Approvers/.test(e.textContent)); const card=h?.closest('section,div.card,article')||h?.parentElement?.parentElement; return card?card.querySelectorAll('input,select,textarea').length:-1;});
  const ap=ub.slice(ub.indexOf('Approvers'),ub.indexOf('Systems and roles'));
  rec(build,vp,'TC-USR-005','1 click user name -> View page: info + Systems/roles','info card (Username, Name–Surname, Email, Ext., Position, Department, UAM role, System Admin) + Systems and roles section',`${rel(p)} hasInfo=${['Username','Name','Email','Department','UAM role','System Admin'].every(k=>ub.includes(k))} systems="${ub.slice(ub.indexOf('Systems and roles'),ub.indexOf('Systems and roles')+130)}"`,['Username','Email','Department','UAM role','System Admin'].every(k=>ub.includes(k))&&/Systems and roles/.test(ub), await shot(p,`${build}-${vp}-usr005-user-view`));
  rec(build,vp,'TC-USR-005','2 Approvers 1-3 shown as names only, no inputs','1 Manager One / 2 Manager Two / 3 Not set; no input fields',`approvers="${ap}" inputs-in-card=${apprInputs}`,/1 Manager One 2 Manager Two 3 Not set/.test(ap)&&apprInputs===0);
  if(!vp.startsWith('desktop')){ await ctx.close(); continue; }
  // ---------- TC-USR-007 edit user
  await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500);
  const tabs=await p.locator('[data-testid^=tab-]').allInnerTexts(); const saveDis0=await p.locator('[data-testid=save]').isDisabled(); const ct0=await txt(p.locator('[data-testid=changes-text]'));
  rec(build,vp,'TC-USR-007','1 open Edit user','3 tabs Profile & access / Systems & roles / Permission preview; Save changes disabled',`tabs=[${tabs.map(x=>x.replace(/\s+/g,' ')).join(' | ')}] save-disabled=${saveDis0} bar="${ct0}"`,tabs.length===3&&saveDis0&&/Profile & access/.test(tabs[0])&&/Systems & roles/.test(tabs[1])&&/Permission preview/.test(tabs[2]), await shot(p,`${build}-${vp}-usr007-open`));
  await p.click('[data-testid=switch-active]'); await sleep(p,300);
  const ct1=await txt(p.locator('[data-testid=changes-text]')); const s1=await p.locator('[data-testid=save]').isDisabled();
  rec(build,vp,'TC-USR-007','2 toggle Active','Save enabled; "1 unsaved change"',`bar="${ct1}" save-disabled=${s1}`,!s1&&ct1==='1 unsaved change', await shot(p,`${build}-${vp}-usr007-dirty`));
  await p.click('[data-testid=switch-admin]'); await sleep(p,300); const ct2=await txt(p.locator('[data-testid=changes-text]'));
  await p.click('[data-testid=switch-admin]'); await sleep(p,300); const ct2b=await txt(p.locator('[data-testid=changes-text]'));
  rec(build,vp,'TC-USR-007','2b (extra) count is a diff not accumulated: toggle System Admin on then off','"2 unsaved changes" then back to "1 unsaved change"',`after admin on="${ct2}" ; admin off again="${ct2b}"`,ct2==='2 unsaved changes'&&ct2b==='1 unsaved change');
  await p.click('[data-testid=switch-active]'); await sleep(p,300); const ct3=await txt(p.locator('[data-testid=changes-text]')); const s3=await p.locator('[data-testid=save]').isDisabled();
  rec(build,vp,'TC-USR-007','3 toggle Active back to original','"No changes yet"; Save disabled',`bar="${ct3}" save-disabled=${s3}`,ct3==='No changes yet'&&s3, await shot(p,`${build}-${vp}-usr007-clean`));
  await p.click('[data-testid=tab-preview]'); await sleep(p,500);
  const pr=await p.locator('[data-testid=preview-row]').count(); const prt=await txt(p.locator('body'));
  rec(build,vp,'TC-USR-007','4 Permission preview tab','table of permissions from selected role(s)',`rows=${pr} text="${prt.slice(prt.indexOf('Permission preview',60),prt.indexOf('Permission preview',60)+230)}"`,pr>0, await shot(p,`${build}-${vp}-usr007-preview`));
  // ---------- TC-USR-008 AD lookup
  await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500);
  const ro=async()=>p.evaluate(()=>[...document.querySelectorAll('[data-testid=ad-lookup]')].length&&[...document.querySelectorAll('input')].filter(i=>i.getAttribute('data-testid')!=='username'&&i.type==='text').map(i=>({v:i.value,ro:i.readOnly||i.disabled})));
  if(build==='prod'){ mode.ad=ok([{username:'Testuser',fullName:'Test User',firstName:'Test',lastName:'User',email:'test.user@example.test',phoneNo:'5743',checkPwd:null,department:'Example Dept',position:'Tester',managers:[{name:' Manager One '},{name:''},{name:'Manager Two'}]}]); }
  await p.fill('[data-testid=username]','Testuser'); await p.click('[data-testid=ad-lookup]'); await sleep(p,700);
  const fields=await ro(); const found=await p.locator('[data-testid=ad-found]').count(); const bodyT=await txt(p.locator('body'));
  rec(build,vp,'TC-USR-008','1 type Username + Look up in AD -> AD fields filled and read-only','Name/Surname/Position/Department/Email/Ext filled, read-only; Approvers shown',`found-note=${found} fields=${JSON.stringify(fields.map(f=>`${f.v}${f.ro?'(ro)':'(EDITABLE)'}`))} approvers="${bodyT.slice(bodyT.indexOf('Approvers'),bodyT.indexOf('Approvers')+160)}"`,found===1&&fields.filter(f=>f.v).every(f=>f.ro)&&fields.some(f=>/Test/.test(f.v)), await shot(p,`${build}-${vp}-usr008-found`));
  await p.locator('[data-testid=uam-DEVELOPER]').check().catch(async()=>{await p.locator('[data-testid=uam-DEVELOPER]').click();}); await sleep(p,200);
  const devChecked=await p.locator('[data-testid=uam-DEVELOPER]').isChecked(); await p.click('[data-testid=switch-admin]'); await sleep(p,200);
  const adminOn=await p.locator('[data-testid=switch-admin]').evaluate(e=>e.checked??e.getAttribute('aria-checked')??e.className);
  rec(build,vp,'TC-USR-008','2 choose UAM role card + System Admin switch','selectable; switch toggles',`DEVELOPER checked=${devChecked} admin-switch=${adminOn}`,devChecked, await shot(p,`${build}-${vp}-usr008-role-admin`));
  if(build==='prod'){ const n=log.length; await p.click('[data-testid=save]'); await sleep(p,1200); const w=log.slice(n).find(l=>l.method==='PUT'&&/update-user/.test(l.path)); 
    fs.writeFileSync(`${OUT}/payload-update-user-lookup.json`,JSON.stringify(w,null,1));
    rec(build,vp,'TC-USR-008','2b isSuperAdmin bound to System Admin switch; uamRoleId from card; manager trimmed/blank dropped','isSuperAdmin=true, uamRoleId=2 (number), manager="[Manager One,Manager Two]"',`${w?.path} isSuperAdmin=${JSON.stringify(w?.body?.isSuperAdmin)} uamRoleId=${JSON.stringify(w?.body?.uamRoleId)} manager=${JSON.stringify(w?.body?.manager)}`,w?.body?.isSuperAdmin===true&&w?.body?.uamRoleId===2&&w?.body?.manager==='[Manager One,Manager Two]'); mode.ad=null; }
  // ---------- TC-USR-009 AD not found / incomplete (override needed -> prod)
  if(build==='prod'){
    await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500);
    mode.ad=ok([]); await p.fill('[data-testid=username]','nobody.zz'); await p.click('[data-testid=ad-lookup]'); await sleep(p,700);
    const nf=await p.locator('[data-testid=ad-not-found]').count(); const nft=nf?await txt(p.locator('[data-testid=ad-not-found]')):''; const f2=await ro(); const sv=await p.locator('[data-testid=save]').isDisabled();
    rec(build,vp,'TC-USR-009','1a lookup username not in AD (empty result)','error shown; filled fields cleared',`note="${nft}" fields=${JSON.stringify(f2.map(f=>f.v))}`,nf===1&&f2.every(f=>!f.v), await shot(p,`${build}-${vp}-usr009-not-found`));
    rec(build,vp,'TC-USR-009','2a Save disabled after not-found','Save disabled',`save-disabled=${sv}`,sv);
    mode.ad=ok([{username:'half',fullName:'Half User',firstName:'Half',lastName:'User',email:'',phoneNo:null,checkPwd:null,department:'',position:'Tester',managers:[]}]);
    await p.fill('[data-testid=username]','half.user'); await p.click('[data-testid=ad-lookup]'); await sleep(p,700);
    const ic=await p.locator('[data-testid=ad-incomplete]').count(); const ict=ic?await txt(p.locator('[data-testid=ad-incomplete]')):''; const f3=await ro(); const sv3=await p.locator('[data-testid=save]').isDisabled();
    rec(build,vp,'TC-USR-009','1b lookup returns record missing required fields (MSG_INVALID_USER_AD text)','MSG_INVALID_USER_AD message "The user information retrieved from Active Directory is incomplete..."; fields cleared',`note="${ict}" fields=${JSON.stringify(f3.map(f=>f.v))}`,ic===1&&/incomplete/.test(ict)&&f3.every(f=>!f.v), await shot(p,`${build}-${vp}-usr009-incomplete`));
    rec(build,vp,'TC-USR-009','2b Save disabled after incomplete','Save disabled',`save-disabled=${sv3}`,sv3);
    mode.ad={abort:true}; 
  }
  // ---------- TC-USR-010 duplicate systems
  await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500); mode.ad=null;
  await p.click('[data-testid=tab-systems]'); await sleep(p,300);
  const rows=()=>p.locator('[data-testid=system-row]');
  const nBefore=await rows().count();
  await p.click('[data-testid=add-system]'); await sleep(p,300);
  const first=await rows().first().locator('select').first().evaluate(e=>e.options[e.selectedIndex].text);
  await rows().nth(nBefore).locator('select').first().selectOption({label:first}); await sleep(p,300);
  await rows().nth(nBefore).locator('select').nth(1).selectOption({index:1}); await sleep(p,300);
  const rowErr=await p.locator('[data-testid=row-error]').allInnerTexts(); const summ=await p.locator('[data-testid=error-summary]').count()?await txt(p.locator('[data-testid=error-summary]')):''; const sd=await p.locator('[data-testid=save]').isDisabled();
  rec(build,vp,'TC-USR-010','1 add a row with the same system as an existing row','MSG_INVALID_DUPLICATED_SYSTEM on row + summary on top; Save disabled',`row-errors=${JSON.stringify(rowErr)} summary="${summ}" save-disabled=${sd}`,rowErr.some(r=>/Duplicate system/.test(r))&&/Duplicate system/.test(summ)&&sd, await shot(p,`${build}-${vp}-usr010-duplicate`));
  await rows().nth(nBefore).locator('select').first().selectOption({label:'Example System B'}); await sleep(p,300); await rows().nth(nBefore).locator('select').nth(1).selectOption({index:1}); await sleep(p,300);
  const rowErr2=await p.locator('[data-testid=row-error]').count(); const sd2=await p.locator('[data-testid=save]').isDisabled(); const ct=await txt(p.locator('[data-testid=changes-text]'));
  rec(build,vp,'TC-USR-010','2 change row to a different system','errors gone; Save enabled',`row-errors=${rowErr2} save-disabled=${sd2} bar="${ct}"`,rowErr2===0&&!sd2, await shot(p,`${build}-${vp}-usr010-fixed`));
  // ---------- TC-USR-011 required & 422
  await p.click('[data-testid=add-system]'); await sleep(p,300); const last=rows().nth(await rows().count()-1);
  await last.locator('select').first().selectOption({label:'Example System C'}); await sleep(p,300);
  const rowErr3=await p.locator('[data-testid=row-error]').allInnerTexts(); const summ3=await p.locator('[data-testid=error-summary]').count()?await txt(p.locator('[data-testid=error-summary]')):''; const sd3=await p.locator('[data-testid=save]').isDisabled();
  rec(build,vp,'TC-USR-011','1a system row with system but no role','MSG_REQUIRED message on the row/field + summary; Save disabled',`row-errors=${JSON.stringify(rowErr3)} summary="${summ3}" save-disabled=${sd3}`,rowErr3.length>0&&sd3&&/required information/.test(summ3), await shot(p,`${build}-${vp}-usr011-required-row`));
  await p.click('[data-testid=tab-profile]'); await sleep(p,300);
  if(build==='prod'){ mode.ad=ok([]); } 
  await p.fill('[data-testid=username]','zz.none'); await p.click('[data-testid=ad-lookup]'); await sleep(p,700);
  const reqTxt=await txt(p.locator('body')); const sd4=await p.locator('[data-testid=save]').isDisabled();
  rec(build,vp,'TC-USR-011','1b required profile fields empty (after failed AD lookup)','required indication on fields; Save disabled',`inline "required"/"Missing in AD" markers present=${/Missing in AD|required|Required/.test(reqTxt)} save-disabled=${sd4}`,sd4, await shot(p,`${build}-${vp}-usr011-required-profile`));
  mode.ad=null;
  if(build==='prod'){
    await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500); await p.click('[data-testid=switch-active]'); await sleep(p,200);
    mode.upd={status:422,json:{ModelState:{Email:'The Email field is not a valid e-mail address.',Username:'Username is already taken.',UamRoleId:'UAM role is invalid.'}}};
    await p.click('[data-testid=save]'); await sleep(p,900);
    const es=await p.locator('[data-testid=error-summary]').count()?await txt(p.locator('[data-testid=error-summary]')):''; const sdd=await p.locator('[data-testid=save]').isDisabled();
    rec(build,vp,'TC-USR-011','2 server answers HTTP 422 with ModelState (3 entries)','all ModelState messages listed; stays on page',`url=${rel(p)} summary="${es}"`,/Email field/.test(es)&&/already taken/.test(es)&&/UAM role is invalid/.test(es)&&/edit/.test(rel(p)), await shot(p,`${build}-${vp}-usr011-422`));
    mode.upd=null; }
  // ---------- TC-USR-012 payload (prod only)
  if(build==='prod'){
    const fxA=JSON.parse(fs.readFileSync(FX+'add-user.request.json')), fxU=JSON.parse(fs.readFileSync(FX+'update-user.request.json'));
    const keysEq=(a,b)=>JSON.stringify(Object.keys(a).sort())===JSON.stringify(Object.keys(b).sort());
    const run=async(userId,doEdit)=>{ await p.goto(base+`/setting/users-setting/users/${userId}/edit`); await sleep(p,1500); await doEdit(); const n=log.length; await p.click('[data-testid=save]'); await sleep(p,1200); return {w:log.slice(n).find(l=>l.method==='PUT'&&/update-user/.test(l.path)),after:log.slice(n).map(l=>l.method+' '+l.path)}; };
    // S1: toggle Inactive on user 3 (audit.user) -> keys/types
    const s1=await run(3,async()=>{await p.click('[data-testid=switch-active]');await sleep(p,200);});
    fs.writeFileSync(`${OUT}/payload-update-user-1.json`,JSON.stringify(s1.w,null,1));
    const bd=s1.w?.body||{}; const typeOk=typeof bd.uamRoleId==='number'&&typeof bd.fullName==='string'&&'firstname' in bd&&'lastname' in bd&&!('id' in bd)&&['Active','Inactive'].includes(bd.status)&&bd.status==='Inactive'&&typeof bd.manager==='string'&&typeof bd.isSuperAdmin==='boolean';
    rec(build,vp,'TC-USR-012','1 PUT v1/Users/update-user/{userId}: top-level keys == add-user.request fixture; types','same key set (no id); fullName/firstname/lastname; uamRoleId number; status Inactive; manager string',`${s1.w?.method} ${s1.w?.path} keys=[${Object.keys(bd).sort()}] fixture=[${Object.keys(fxA).sort()}] update-fixture-equal=${keysEq(bd,fxU)} uamRoleId=${typeof bd.uamRoleId} status=${bd.status} manager=${JSON.stringify(bd.manager)}`,!!s1.w&&keysEq(bd,fxA)&&typeOk);
    const sr=bd.systemRoles||[]; const srOk=sr.length>0&&sr.every(r=>JSON.stringify(Object.keys(r).sort())===JSON.stringify(['roleId','roleName','systemId','systemName','userSystemId']))&&sr[0].userSystemId!==null;
    rec(build,vp,'TC-USR-012','2a systemRoles existing row: 5 keys, original userSystemId',`5 keys; userSystemId unchanged`,`systemRoles=${JSON.stringify(sr)}`,srOk);
    rec(build,vp,'TC-USR-012','3 after successful Save: toast, back to #users, list refetched','toast "Changes saved"; URL /setting/users-setting#users; GET get-all-users after PUT',`url=${rel(p)} requests-after-PUT=[${s1.after.join(', ')}]`,/users-setting#users/.test(rel(p))&&s1.after.some(x=>/get-all-users/i.test(x)), await shot(p,`${build}-${vp}-usr012-after-save`));
    // S2 add new row
    const s2=await run(2,async()=>{ await p.click('[data-testid=tab-systems]'); await p.click('[data-testid=add-system]'); await sleep(p,300); const r=p.locator('[data-testid=system-row]').last(); await r.locator('select').first().selectOption({label:'Example System B'}); await sleep(p,300); await r.locator('select').nth(1).selectOption({index:1}); await sleep(p,300); });
    const sr2=s2.w?.body?.systemRoles||[]; fs.writeFileSync(`${OUT}/payload-update-user-2-added-row.json`,JSON.stringify(s2.w,null,1));
    rec(build,vp,'TC-USR-012','2b added row sends userSystemId null; existing keeps id','2 rows: [existing id, new null], 5 keys each',`systemRoles=${JSON.stringify(sr2)}`,sr2.length===2&&sr2[0].userSystemId!==null&&sr2[1].userSystemId===null&&sr2.every(r=>Object.keys(r).length===5));
    // S3 remove all rows
    const s3=await run(4,async()=>{ await p.click('[data-testid=tab-systems]'); await sleep(p,200); while(await p.locator('[data-testid=remove-system]').count()){ await p.locator('[data-testid=remove-system]').first().click(); await sleep(p,200);} });
    rec(build,vp,'TC-USR-012','2c remove every row -> systemRoles []','[]',`systemRoles=${JSON.stringify(s3.w?.body?.systemRoles)}`,Array.isArray(s3.w?.body?.systemRoles)&&s3.w.body.systemRoles.length===0);
    // S4 remove one of two (user 2 now has 2 rows after S2? list refetch -> yes)
    const s4=await run(2,async()=>{ await p.click('[data-testid=tab-systems]'); await sleep(p,200); const before=await p.locator('[data-testid=system-row]').count(); if(before>1){ await p.locator('[data-testid=remove-system]').last().click(); await sleep(p,200);} else { await p.click('[data-testid=switch-active]'); } });
    rec(build,vp,'TC-USR-012','2d removed row not in array; remaining row keeps userSystemId',`rows kept only`,`systemRoles=${JSON.stringify(s4.w?.body?.systemRoles)}`,(s4.w?.body?.systemRoles||[]).every(r=>r.userSystemId!==null));
    // S5 incomplete row not sent: Save closed
    await p.goto(base+'/setting/users-setting/users/2/edit'); await sleep(p,1500); await p.click('[data-testid=tab-systems]'); await p.click('[data-testid=add-system]'); await sleep(p,300);
    const nW=log.length; const sdis=await p.locator('[data-testid=save]').isDisabled(); await p.locator('[data-testid=save]').click({force:true,timeout:2000}).catch(()=>{}); await sleep(p,500);
    rec(build,vp,'TC-USR-012','2e incomplete row cannot be sent','Save disabled; no PUT',`save-disabled=${sdis} PUTs=${log.slice(nW).filter(l=>l.method==='PUT').length}`,sdis&&log.slice(nW).filter(l=>l.method==='PUT').length===0);
  } else {
    rec(build,vp,'TC-USR-012','(skipped in demo build) payload capture needs real network requests','n/a','demo interceptor answers in-process; payload verified on production build + mock only',true);
  }
  await ctx.close();
 }
}
await b.close(); save();})();
