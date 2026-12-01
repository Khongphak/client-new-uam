const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const rel=H.rel;
const B={prod:'http://localhost:4302',demo:'http://localhost:4301'}; const sleep=(p,ms=500)=>p.waitForTimeout(ms);
const DATA=/\/v[12]\/(?!auth\/)/;
(async()=>{ const b=await chromium.launch();
for (const build of ['prod','demo']) { const base=B[build];
 for (const [vp,size] of [['desktop1440',{width:1440,height:900}],['phone390',{width:390,height:844}]]) {
  // ---- TC-AUT-007 (signed out)
  { const ctx=await b.newContext({viewport:size}); if(build==='prod') await L.prodMock(ctx); const p=await ctx.newPage();
   for(const u of ['/home','/setting/system-setting','/report','/pdpaconsent']){ await p.goto(base+u); await sleep(p,500); rec(build,vp,'TC-AUT-007',`1 signed-out open ${u}`,'-> /login',rel(p),/^\/login/.test(rel(p)),u==='/home'?await shot(p,`${build}-${vp}-aut007-login`):null); }
   for(const u of ['/login','/notfound']){ await p.goto(base+u); await sleep(p,400); rec(build,vp,'TC-AUT-007',`2 signed-out open ${u} (public)`,u,rel(p),rel(p)===u); }
   await ctx.close(); }
  // ---- logged-in flows
  const logoutVia=async(p)=>{ if(!(await p.locator('[data-testid=shell-logout]').isVisible())){ await p.click('[data-testid=shell-user-toggle]'); await sleep(p,300);} await p.click('[data-testid=shell-logout]'); await sleep(p,1000); };
  const loginUser=async(p,user='admin.user')=>{ await p.goto(base+'/login'); await p.fill('[data-testid=login-username]',user); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await sleep(p,1300); };
  // TC-AUT-008 reload / new tab
  { const ctx=await b.newContext({viewport:size}); if(build==='prod') await L.prodMock(ctx); const p=await ctx.newPage(); await loginUser(p);
   await p.reload(); await sleep(p,1200); const shell=await p.locator('[data-testid=shell-topbar]').count(); const st=await p.evaluate(()=>JSON.stringify([sessionStorage.getItem('uam.session'),Object.keys(localStorage)]));
   rec(build,vp,'TC-AUT-008','1 reload at /home while signed in','still on /home with shell (not blank)',`${rel(p)} shell=${shell}`,rel(p)==='/home'&&shell>0, await shot(p,`${build}-${vp}-aut008-reload`));
   const c2=await b.newContext({viewport:size}); if(build==='prod') await L.prodMock(c2); const p2=await c2.newPage(); await p2.goto(base+'/home'); await sleep(p2,600);
   rec(build,vp,'TC-AUT-008','2 open /home in new tab without session','-> /login',rel(p2),/^\/login/.test(rel(p2))); await c2.close(); await ctx.close(); }
  // TC-AUT-010
  { const ctx=await b.newContext({viewport:size}); let mode=null; const log=build==='prod'?await L.prodMock(ctx,{override:(e)=>mode&&/auth\/logout/.test(e.path)?mode:null}):[]; const p=await ctx.newPage(); await loginUser(p);
   const pre=rel(p); const n0=log.length; await logoutVia(p);
   const ss=await p.evaluate(()=>sessionStorage.getItem('uam.session')); const lk=await p.evaluate(()=>Object.keys(localStorage));
   rec(build,vp,'TC-AUT-010','1 click Logout in shell','-> /login; sessionStorage has no uam.session; localStorage only uam.rememberedUsername (if any)',`from ${pre} -> ${rel(p)} sessionStorage.uam.session=${ss} localStorage keys=${JSON.stringify(lk)}`,/^\/login/.test(rel(p))&&!ss&&lk.every(k=>k==='uam.rememberedUsername'), await shot(p,`${build}-${vp}-aut010-after-logout`));
   if(build==='prod'){ const lo=log.slice(n0).filter(l=>/auth\/logout/.test(l.path)); const bd=lo[0]?.body||{};
    rec(build,vp,'TC-AUT-010','2 network on Logout (production+mock)','exactly 1 POST v1/auth/logout, body keys {Username, ClientId}',`count=${lo.length} ${lo[0]?.method} ${lo[0]?.path} body keys=[${Object.keys(bd)}] Username=${JSON.stringify(bd.Username)} ClientId=${JSON.stringify(bd.ClientId)}`,lo.length===1&&lo[0].method==='POST'&&JSON.stringify(Object.keys(bd).sort())==='["ClientId","Username"]'); }
   else rec(build,vp,'TC-AUT-010','2 network on Logout','(demo build: interceptor answers in-process, not observable) verified on production+mock','n/a',true);
   // 4 direct URLs after logout, no data requests
   const n1=log.length; const outs=[];
   for(const u of ['/home','/setting/system-setting','/setting/users-setting','/report']){ await p.goto(base+u); await sleep(p,500); outs.push(`${u} -> ${rel(p)}`); }
   const okRet=outs.every(o=>/-> \/login\?returnUrl=/.test(o)); const dataReq=log.slice(n1).filter(l=>DATA.test(l.path));
   rec(build,vp,'TC-AUT-010','4 after logout open /home, /setting/system-setting, /setting/users-setting, /report','each -> /login?returnUrl=…; no data endpoint requests',`${outs.join(' ; ')} ; data-requests=${dataReq.length}`,okRet&&dataReq.length===0);
   // 5 back / reload
   await p.goBack(); await sleep(p,500); const afterBack=rel(p); await p.reload(); await sleep(p,700); const afterReload=rel(p); const shellN=await p.locator('[data-testid=shell-topbar]').count();
   rec(build,vp,'TC-AUT-010','5 Back then reload after logout','stays at login, app not entered',`after Back=${afterBack} ; after reload=${afterReload} shell=${shellN}`,/^\/login/.test(afterReload)&&shellN===0, await shot(p,`${build}-${vp}-aut010-back-reload`));
   // 6 login again
   await loginUser(p); rec(build,vp,'TC-AUT-010','6 login again','-> /home',rel(p),rel(p)==='/home', await shot(p,`${build}-${vp}-aut010-relogin`));
   // 3 logout while logout request fails (prod): abort + 50001
   if(build==='prod'){ for(const [label,m] of [['aborted (network)','abort'],['RESULT_CODE 50001',{json:{status:'IP-E-0001',statusCode:'50001',message:'QA mock 50001',data:null}}]]){
     mode=m; await p.goto(base+'/home'); await sleep(p,1000); const pre2=rel(p); await logoutVia(p); await sleep(p,500);
     const ss2=await p.evaluate(()=>sessionStorage.getItem('uam.session')); const dlg=await p.locator('.p-dialog:visible').count();
     rec(build,vp,'TC-AUT-010',`3 Logout while the logout request is ${label}`,'session still cleared; -> /login (error dialog may or may not show)',`from ${pre2} -> ${rel(p)} sessionStorage.uam.session=${ss2} dialogs-visible=${dlg}`,/^\/login/.test(rel(p))&&!ss2, await shot(p,`${build}-${vp}-aut010-logout-fail-${m==='abort'?'abort':'50001'}`));
     mode=null; await p.goto(base+'/home'); await sleep(p,500); if(!/^\/home/.test(rel(p))) await loginUser(p); } }
   await ctx.close(); }
 }
}
await b.close(); save();})();
