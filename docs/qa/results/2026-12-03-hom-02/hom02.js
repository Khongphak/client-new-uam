// TC-HOM-002 (UAM-HOM-02): Home loading / empty / error; prod build + demo-api route mock.
// usage: NODE_PATH=/opt/node-tools/node_modules node hom02.js <outdir>  (server on :4303; demoapi.cjs next to script)
const { chromium } = require('playwright'); const L = require('./lib'); const H = require('./h');
const OUT = process.argv[2]; const { rec, shot, save } = H.mk(OUT); const base = 'http://localhost:4303';
const TC = 'TC-HOM-002';
const ROLES = [['dev.user','DEVELOPER'],['admin.user','ADMIN'],['audit.user','AUDIT'],['plain.user','USER']];
const OKENV = (data) => ({ status:'IP-S-0001', statusCode:'20000', message:'Success', data });
const txt = (p, sel) => p.locator(sel).first().innerText().then(t=>t.replace(/\s+/g,' ').trim()).catch(()=>null);
(async () => {
  const b = await chromium.launch();
  // mode: 'ok' | 'slow' | 'empty' | 'http500' | 'rc50001'
  const open = async (user, size, label) => {
    const ctx = await b.newContext({ viewport: size }); await L.prodMock(ctx);
    const st = { mode: 'ok', delay: 3000, reqs: 0 };
    await ctx.route(/\/v1\/Home\/get-userSystems/, async (r) => {
      st.reqs++;
      if (st.mode === 'slow') { await new Promise(res => setTimeout(res, st.delay)); return r.fallback(); }
      if (st.mode === 'empty') return r.fulfill({ json: OKENV([]) });
      if (st.mode === 'http500') return r.fulfill({ status: 500, json: { status:'IP-E-0001', statusCode:'50000', message:'boom', data:null } });
      if (st.mode === 'rc50001') return r.fulfill({ status: 200, json: { status:'IP-E-0001', statusCode:'50001', message:'Simulated DB error', data:null } });
      return r.fallback();
    });
    const p = await ctx.newPage(); p.st = st; p.errs = []; p.on('console', m => { if (m.type()==='error') p.errs.push(m.text().slice(0,160)); });
    await p.goto(base+'/login'); await p.fill('[data-testid=login-username]',user); await p.fill('[data-testid=login-password]','x');
    return p;
  };
  const submit = async (p) => { await p.click('[data-testid=login-submit]'); };
  const dlgOpen = (p) => p.locator('[data-testid=dlg-close]:visible').count();
  const dlgText = (p) => txt(p, '[data-testid=u-dialog-message]');
  for (const [VP, size, roles] of [['desktop1440',{width:1440,height:900},ROLES],['phone390',{width:390,height:844},[ROLES[0]]]]) {
    const sup = VP==='phone390' ? ' (ข้อมูลเสริม ไม่นับ)' : '';
    for (const [user, role] of roles) {
      const tag = `${VP}-${role}`;
      // ---- Step 1: slow API -> skeleton
      let p = await open(user, size); p.st.mode = 'slow'; p.st.delay = 3500; await submit(p);
      await p.waitForTimeout(1200);
      let sk = await p.locator('[data-testid=home-skeleton]').count(), cards = await p.locator('.skel-card').count(), grid = await p.locator('[data-testid=home-grid]').count(), sum = await txt(p,'[data-testid=home-summary]');
      let h1 = await txt(p,'h1'); const dl = await dlgOpen(p);
      let ok1 = sk===1 && cards>0 && grid===0 && dl===0;
      rec('prod',VP,TC,`1 ${role} API ช้า -> skeleton${sup}`,'เห็น skeleton (ไม่ใช่ list/empty/error) ระหว่างรอ',`url=${H.rel(p)} h1="${h1}" summary="${sum}" home-skeleton=${sk} skel-card=${cards} home-grid=${grid} dialog=${dl}`, ok1, await shot(p,`${tag}-1-skeleton`));
      await p.waitForSelector('[data-testid=home-grid]',{timeout:8000}).catch(()=>{});
      const n = await p.locator('[data-testid=home-grid] a').count(); const skAfter = await p.locator('[data-testid=home-skeleton]').count();
      rec('prod',VP,TC,`1b ${role} (ต่อเนื่อง) API ตอบแล้ว skeleton หายและแสดง list${sup}`,'skeleton หาย แสดง list',`home-grid cards=${n} skeleton=${skAfter} summary="${await txt(p,'[data-testid=home-summary]')}"`, n>0 && skAfter===0, await shot(p,`${tag}-1b-after-slow`));
      await p.context().close();
      // ---- Step 2: no systems -> empty
      p = await open(user, size); p.st.mode = 'empty'; await submit(p); await p.waitForTimeout(1800);
      const em = await p.locator('[data-testid=home-empty]').count(); const emText = await txt(p,'[data-testid=home-empty]');
      const sup2 = p.locator('[data-testid=home-support]'); const supHref = await sup2.getAttribute('href').catch(()=>null); const supTxt = await txt(p,'[data-testid=home-support]');
      sum = await txt(p,'[data-testid=home-summary]'); const dl2 = await dlgOpen(p);
      const ok2 = em===1 && /No systems yet/.test(emText||'') && /You don’t have a role in any system/.test(emText||'') && /Contact IT Support/.test(supTxt||'') && dl2===0 && (await p.locator('[data-testid=home-grid]').count())===0;
      rec('prod',VP,TC,`2 ${role} ไม่มีระบบ -> empty${sup}`,'empty "No systems yet" + ข้อความแนะนำ + ปุ่ม Contact IT Support',`home-empty=${em} text="${emText}" support-btn="${supTxt}" href=${supHref} summary="${sum}" dialog=${dl2}`, ok2, await shot(p,`${tag}-2-empty`));
      await p.context().close();
      // ---- Step 3: API fail (500 and RESULT_CODE 50001)
      if (role==='AUDIT'||role==='USER') continue;
      for (const [mode, mlabel] of [['http500','HTTP 500'],['rc50001','RESULT_CODE 50001']]) {
        p = await open(user, size); p.st.mode = mode; await submit(p); await p.waitForTimeout(2000);
        const er = await p.locator('[data-testid=home-error]').count(); const erText = await txt(p,'[data-testid=home-error]');
        const retryBtn = p.locator('[data-testid=home-retry]'); const retryTxt = await txt(p,'[data-testid=home-retry]');
        const dOpen = await dlgOpen(p); const dT = await dlgText(p);
        const hit = await p.evaluate(() => { const b = document.querySelector('[data-testid=home-retry]'); if (!b) return null; const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.x+r.width/2, r.y+r.height/2); return { top: e ? (e.tagName+'.'+(e.className||'').toString().slice(0,60)) : null, hitsButton: !!e && (e===b || b.contains(e)) }; });
        const okA = er===1 && /We couldn’t load your systems/.test(erText||'') && /Try again/.test(retryTxt||'');
        rec('prod',VP,TC,`3a ${role} [${mlabel}] error state (dialog ERR-03 เปิดอยู่)${sup}`,'error "We couldn’t load your systems" + ปุ่ม Try again; dialog ERR-03 ขึ้นพร้อมกัน',`home-error=${er} text="${erText}" dialogOpen=${dOpen} dialog="${(dT||'').slice(0,120)}" elementFromPoint(retry)=${JSON.stringify(hit)}`, okA, await shot(p,`${tag}-3a-${mode}-error-dialog-open`));
        // click retry while dialog open (evidence for #140; not counted)
        const before = p.st.reqs; let clickRes;
        try { await retryBtn.click({ timeout: 2500 }); clickRes = 'clicked'; } catch (e) { clickRes = 'NOT clickable: ' + String(e.message).split('\n').filter(l=>/intercepts|not visible|Timeout/.test(l)).slice(0,2).join(' / ').slice(0,260); }
        await p.waitForTimeout(800);
        rec('prod',VP,TC,`3a' ${role} [${mlabel}] กด Try again (home-retry) ตอน dialog เปิด — หลักฐาน #140 ไม่นับ fail`,'(ข้อเท็จจริง) ปุ่มถูก overlay บัง',`${clickRes}; requests ต่อ get-userSystems ก่อน/หลัง=${before}/${p.st.reqs}`, true, null);
        // close dialog
        await p.click('[data-testid=dlg-close] button'); await p.waitForTimeout(600);
        const dAfter = await dlgOpen(p); const er2 = await p.locator('[data-testid=home-error]').count();
        rec('prod',VP,TC,`3b ${role} [${mlabel}] กด Close dialog แล้วเห็น error state + ปุ่ม Try again กดได้${sup}`,'dialog ปิด; error state ยังอยู่ พร้อมปุ่ม Try again',`dialogOpen=${dAfter} home-error=${er2}`, dAfter===0 && er2===1, await shot(p,`${tag}-3b-${mode}-after-close`));
        // retry while still failing (real click)
        const r0 = p.st.reqs; await retryBtn.click({ timeout: 4000 }).catch(()=>{}); await p.waitForTimeout(1200);
        const dStill = await dlgOpen(p); const erStill = await p.locator('[data-testid=home-error]').count(); const sk = await p.locator('[data-testid=home-skeleton]').count();
        rec('prod',VP,TC,`3c ${role} [${mlabel}] retry ขณะ API ยังล้ม (ข้อมูลเสริม)`,'(เสริม) ยิงซ้ำ -> error + dialog ใหม่',`requests +${p.st.reqs-r0}; home-error=${erStill} dialogOpen=${dStill} skeleton=${sk}`, true, await shot(p,`${tag}-3c-${mode}-retry-still-failing`));
        if (dStill) { await p.click('[data-testid=dlg-close] button').catch(()=>{}); await p.waitForTimeout(500); }
        // API recovers -> retry
        p.st.mode = 'ok'; const r1 = p.st.reqs; await retryBtn.click({ timeout: 4000 }).catch((e)=>rec('prod',VP,TC,`3d ${role} [${mlabel}] click retry failed`,'', e.message.slice(0,200), false));
        await p.waitForSelector('[data-testid=home-grid]',{timeout:6000}).catch(()=>{}); await p.waitForTimeout(500);
        const gridN = await p.locator('[data-testid=home-grid] a').count(); const er3 = await p.locator('[data-testid=home-error]').count(); const dl3 = await dlgOpen(p);
        rec('prod',VP,TC,`3d ${role} [${mlabel}] กด Try again หลัง Close dialog (API กลับมาปกติ) -> กลับเป็น list${sup}`,'โหลดใหม่ แสดง list; error หาย',`requests +${p.st.reqs-r1}; home-grid cards=${gridN} home-error=${er3} dialogOpen=${dl3} summary="${await txt(p,'[data-testid=home-summary]')}"`, gridN>0 && er3===0 && p.st.reqs-r1>=1, await shot(p,`${tag}-3d-${mode}-after-retry-list`));
        await p.context().close();
      }
    }
  }
  // extra: dialog's own "Try again" (dlg-retry) on desktop DEVELOPER, API recovered
  { const p = await open('dev.user',{width:1440,height:900}); p.st.mode='http500'; await submit(p); await p.waitForTimeout(1800);
    p.st.mode='ok'; await p.click('[data-testid=dlg-retry] button',{timeout:4000}).catch(()=>{}); await p.waitForTimeout(2500);
    const gridN = await p.locator('[data-testid=home-grid] a').count();
    rec('prod','desktop1440',TC,'3e DEVELOPER (เสริม) กด Try again ใน dialog ERR-03 (API กลับมาปกติ)','(เสริม ไม่นับ) หน้าโหลดใหม่เป็น list',`url=${H.rel(p)} home-grid cards=${gridN} error=${await p.locator('[data-testid=home-error]').count()} dialog=${await dlgOpen(p)}`, true, await shot(p,'desktop1440-DEVELOPER-3e-dialog-try-again'));
    await p.context().close(); }
  save(); await b.close();
})();
