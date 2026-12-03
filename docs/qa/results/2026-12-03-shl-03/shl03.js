// TC-RBAC-007 (UAM-SHL-03): /setting card page filtered by role; production build + demo-api route mock.
// usage: NODE_PATH=/opt/node-tools/node_modules node shl03.js <outdir>   (server on :4303, demoapi.cjs next to script)
const { chromium } = require('playwright'); const L = require('./lib'); const H = require('./h');
const OUT = process.argv[2]; const { rec, shot, save } = H.mk(OUT); const base = 'http://localhost:4303';
const TC = 'TC-RBAC-007'; const VP = 'desktop1440';
const cards = (p) => p.evaluate(() => [...document.querySelectorAll('[data-testid^=setting-card-]')].map(a => ({ tid: a.getAttribute('data-testid'), text: a.innerText.replace(/\s+/g,' ').trim(), href: a.getAttribute('href') })));
(async () => {
  const b = await chromium.launch();
  const sess = async (user) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await L.prodMock(ctx); const p = await ctx.newPage(); const errs=[]; p.on('console', m => { if (m.type()==='error') errs.push(m.text().slice(0,150)); }); await p.goto(base+'/login'); await p.fill('[data-testid=login-username]',user); await p.fill('[data-testid=login-password]','x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1500); p.errs=errs; return p; };
  const sidebar = (p) => p.evaluate(() => [...document.querySelectorAll('nav a, aside a')].map(a => a.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).join(' | '));
  // 1 DEVELOPER
  let p = await sess('dev.user');
  await p.goto(base+'/setting'); await p.waitForTimeout(1200);
  let c = await cards(p), u = H.rel(p);
  rec('prod',VP,TC,'1 DEVELOPER /setting','URL=/setting, การ์ด System Setting เท่านั้น',`url=${u} cards=${JSON.stringify(c)} sidebar=[${await sidebar(p)}]`, u==='/setting' && c.length===1 && /^System Setting/.test(c[0].text), await shot(p,`${VP}-1-developer-setting`));
  // 3 click System Setting (as DEVELOPER; then repeat as ADMIN below)
  await p.click('[data-testid=setting-card-system-setting]'); await p.waitForTimeout(1500);
  u = H.rel(p); const h1 = await p.locator('h1:visible').first().innerText().catch(()=>null); const tbl = await p.locator('[data-testid=table-system]').count();
  rec('prod',VP,TC,'3a DEVELOPER click System Setting card','ไปหน้า System Setting',`url=${u} h1=${JSON.stringify(h1)} table-system=${tbl}`, u.startsWith('/setting/system-setting') && tbl>0, await shot(p,`${VP}-3a-developer-click-system-setting`));
  // 2 ADMIN
  p = await sess('admin.user');
  await p.goto(base+'/setting'); await p.waitForTimeout(1200);
  c = await cards(p); u = H.rel(p);
  rec('prod',VP,TC,'2 ADMIN /setting','การ์ด System Setting และ User & Permission',`url=${u} cards=${JSON.stringify(c)}`, u==='/setting' && c.length===2 && /^System Setting/.test(c[0].text) && /^User & Permission/.test(c[1].text), await shot(p,`${VP}-2-admin-setting`));
  await p.click('[data-testid=setting-card-system-setting]'); await p.waitForTimeout(1500);
  u = H.rel(p); const h1b = await p.locator('h1:visible').first().innerText().catch(()=>null); const tb = await p.locator('[data-testid=table-system]').count();
  rec('prod',VP,TC,'3b ADMIN click System Setting card','ไปหน้า System Setting',`url=${u} h1=${JSON.stringify(h1b)} table-system=${tb}`, u.startsWith('/setting/system-setting') && tb>0, await shot(p,`${VP}-3b-admin-click-system-setting`));
  await p.goto(base+'/setting'); await p.waitForTimeout(800);
  await p.click('[data-testid=setting-card-user-permission]'); await p.waitForTimeout(1500);
  rec('prod',VP,TC,'3c (เสริม) ADMIN click User & Permission card','(ข้อมูลเสริม ไม่นับ) ไปหน้า users-setting',`url=${H.rel(p)}`, true, await shot(p,`${VP}-3c-admin-click-user-permission`));
  // 4 no permission: AUDIT and USER
  for (const [user,label] of [['audit.user','AUDIT'],['plain.user','USER']]) {
    p = await sess(user);
    await p.goto(base+'/setting'); await p.waitForTimeout(1500);
    u = H.rel(p); c = await cards(p); const body = (await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,200);
    rec('prod',VP,TC,`4 ${label} /setting`,'แสดงหน้า 403',`url=${u} cards=${c.length} body="${body}"`, /403|forbidden/i.test(body+u) && c.length===0, await shot(p,`${VP}-4-${user.split('.')[0]}-setting-403`));
  }
  save(); await b.close();
})();
