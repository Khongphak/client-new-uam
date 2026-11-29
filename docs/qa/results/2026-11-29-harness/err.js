const { chromium } = require('playwright'); const L=require('./lib'); const H=require('./h');
const OUT=process.argv[2]; const {rec,shot,save}=H.mk(OUT); const rel=H.rel; const base='http://localhost:4302';
const env=(code,msg)=>({json:{status:'IP-E-0001',statusCode:code,message:msg,data:null}});
const CASES=[['TC-ERR-002','40102',env('40102','Session expired (QA mock)')],['TC-ERR-003','network','abort'],['TC-ERR-004','50000',env('50000','QA mock error 50000')],['TC-ERR-004','50001',env('50001','QA mock error 50001')],['TC-ERR-004','50002',env('50002','QA mock error 50002')]];
const DLG='[role=dialog],[role=alertdialog],.p-dialog';
(async()=>{ const b=await chromium.launch();
for (const [vp,size] of [['desktop1440',{width:1440,height:900}]]) {
 for (const where of ['home','report','login']) for (const [tc,code,resp] of CASES) {
  const ctx=await b.newContext({viewport:size}); let fail=null;
  const log=await L.prodMock(ctx,{override:(e)=>{ if(!fail) return null; if(where==='login'){ return /auth\/login/.test(e.path)?fail:null; } return /auth\//.test(e.path)?null:fail; }});
  let t0=0; const p=await ctx.newPage(); const cons=[]; p.on('console',m=>{ if(['error','warning'].includes(m.type())) cons.push(m.type()+': '+m.text()); }); p.on('pageerror',e=>cons.push('pageerror: '+e.message));
  const step=`${where}: ${code}`;
  if(where==='login'){ fail=resp; await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); t0=Date.now(); await p.click('[data-testid=login-submit]'); }
  else { await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1500); fail=resp; t0=Date.now(); await p.goto(base+'/'+where); }
  let ms=null; for(let i=0;i<30;i++){ if(await p.locator(DLG).count()){ ms=Date.now()-t0; break;} await p.waitForTimeout(100); }
  const nd=await p.locator('p-dialog:visible, .p-dialog:visible').count();
  const dt=nd?(await p.locator('.p-dialog:visible').first().innerText()).replace(/\s+/g,' ').trim():'';
  const btns=nd?(await p.locator('.p-dialog:visible button').allInnerTexts()).map(s=>s.trim()).filter(Boolean):[];
  const name=`${where}-${code}`; const img=await shot(p,`err-${name}`);
  const badConsole=cons.filter(c=>/computation|API error/.test(c));
  let exp,pass,extra='';
  if(code==='40102'){ const head=/Your session has expired/.test(dt)&&btns.length===1&&/Log in again/.test(btns[0]);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); const stillOpen=await p.locator('.p-dialog:visible').count()>0;
    const reqs=log.filter(l=>!/auth\//.test(l.path)).length;
    const nLog0=log.filter(l=>/auth\/logout/.test(l.path)).length;
    if(stillOpen) await p.locator('.p-dialog:visible button',{hasText:'Log in again'}).click(); await p.waitForTimeout(800);
    const nLogout=log.filter(l=>/auth\/logout/.test(l.path)).length-nLog0; const ss=await p.evaluate(()=>sessionStorage.getItem('uam.session')); 
    exp='heading "Your session has expired", single button "Log in again", dialogs=1, Esc keeps open, click -> /login, no auth/logout, session cleared';
    extra=` | dialogs=${nd} buttons=[${btns}] Esc-keeps-open=${stillOpen} after-click url=${rel(p)} logout-calls=${nLogout} sessionStorage.uam.session=${ss} non-auth-requests-failed=${reqs}`;
    pass=head&&nd===1&&stillOpen&&/^\/login/.test(rel(p))&&nLogout===0&&!ss&&badConsole.length===0;
  } else if(code==='network'){ exp='dialog "Can’t reach the server", "Check your connection, then try again.", detail label "Error" + value "Network error" (as artboard DlgNetwork: <span>Error</span><b>Network error</b>), buttons Close + Try again';
    pass=/Can’t reach the server/.test(dt)&&/Check your connection, then try again\./.test(dt)&&/Error Network error/.test(dt)&&btns.includes('Close')&&btns.includes('Try again')&&nd===1&&badConsole.length===0;
  } else { exp=`dialog "Something went wrong" with detail "${code} · QA mock error ${code}", buttons Close + Try again`;
    pass=/Something went wrong/.test(dt)&&new RegExp(`${code} · QA mock error ${code}`).test(dt)&&btns.includes('Close')&&btns.includes('Try again')&&nd===1&&badConsole.length===0; }
  if(code!=='40102'){ const before=log.length; if(btns.includes('Try again')){ await p.locator('.p-dialog:visible button',{hasText:'Try again'}).click(); await p.waitForTimeout(800);} const retried=log.length>before; fail=null; extra+=` | Try again re-requested=${retried}`; }
  rec('prod',vp,tc,step,exp+' ; shown without any user interaction (<=3s); no console "API error … computation"',`dialog after ${ms}ms: "${dt.slice(0,230)}" buttons=[${btns}] console-bad=${badConsole.length}${extra}`,!!pass&&ms!==null&&ms<=3000,img);
  await ctx.close();
 }
}
// multiple simultaneous failures -> single dialog (report page, session expiry)
{ const ctx=await b.newContext({viewport:{width:1440,height:900}}); let fail=null; const log=await L.prodMock(ctx,{override:(e)=>fail&&!/auth\//.test(e.path)?fail:null}); const p=await ctx.newPage();
 await p.goto(base+'/login'); await p.fill('[data-testid=login-username]','admin.user'); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1500);
 fail=env('40102','Session expired'); const n0=log.length; await p.goto(base+'/setting/system-setting'); await p.waitForTimeout(2000);
 const fails=log.slice(n0).filter(l=>!/auth\//.test(l.path)); const nd=await p.locator('.p-dialog:visible').count();
 rec('prod','desktop1440','TC-ERR-002','3 several requests fail at once (System Setting page loads 3 lists in parallel)','exactly 1 dialog',`failed requests=${fails.length} [${fails.map(f=>f.path.replace('/v1/','')).join(', ')}] dialogs=${nd}`,nd===1&&fails.length>=2, await shot(p,'err-multi-40102'));
 await ctx.close(); }
await b.close(); save();})();
