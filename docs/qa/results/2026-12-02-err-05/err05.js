// TC-ERR-006 (UAM-ERR-05): table loading / error(retry) / empty on 5 tables; production build + demo-api route mock.
// usage: NODE_PATH=/opt/node-tools/node_modules node err05.js <outdir>   (server on :4302, demoapi.cjs next to script)
const { chromium } = require('playwright'); const L = require('./lib'); const H = require('./h');
const OUT = process.argv[2]; const { rec, shot, save } = H.mk(OUT); const base = 'http://localhost:4302';
const TC = 'TC-ERR-006'; const VP = 'desktop1440';
const TABLES = [
  { id: 'system', name: 'System', url: '/setting/system-setting', tab: null, api: /v1\/Systems\/get-all-systems/, rows: '[data-testid=table-system] tbody tr', emptyTid: 'empty-result', noun: 'result' },
  { id: 'menu', name: 'Menu', url: '/setting/system-setting#menu', tab: 'tab-menu', api: /v1\/Menus\/get-all-menuScreens/, rows: '[data-testid=table-menu] tbody tr', emptyTid: 'empty-result', noun: 'result' },
  { id: 's2s', name: 'System to System', url: '/setting/system-setting#system-to-system', tab: 'tab-system-to-system', api: /v1\/SystemToSystem\/get-all-system-to-system/, rows: '[data-testid=table-system-to-system] tbody tr', emptyTid: 'empty-result', noun: 'result' },
  { id: 'roles', name: 'Roles', url: '/setting/users-setting#roles', tab: null, api: /v1\/Roles\/get-all-roles/, rows: '[data-testid=roles-table] tbody tr', emptyTid: 'none-yet', noun: 'role' },
  { id: 'users', name: 'Users', url: '/setting/users-setting#users', tab: null, api: /v1\/Users\/get-all-users/, rows: '[data-testid=users-table] tbody tr', emptyTid: 'none-yet', noun: 'user' },
];
const env = (code, data, msg = 'x') => ({ status: 'IP-S-0001', statusCode: code, message: msg, data });
(async () => {
  const b = await chromium.launch();
  for (const T of TABLES) {
    // fresh session per table; mode drives the target endpoint
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const log = await L.prodMock(ctx);
    const p = await ctx.newPage(); let mode = 'ok'; const hits = []; const msgs = [];
    p.on('console', (m) => { if (m.type() === 'error') msgs.push(m.text().slice(0, 160)); });
    await p.route(T.api, async (r) => {
      const rq = r.request(); let body = null; try { body = rq.postDataJSON(); } catch {}
      hits.push({ method: rq.method(), url: rq.url(), body, mode });
      if (mode === 'slow') { await new Promise((x) => setTimeout(x, 4000)); return r.fallback(); }
      if (mode === '500') return r.fulfill({ status: 500, json: { message: 'Internal Server Error' } });
      if (mode === '50001') return r.fulfill({ json: env('50001', null, 'Simulated DB error') });
      if (mode === 'empty') return r.fulfill({ json: env('20000', [], 'Success') });
      return r.fallback();
    });
    await p.goto(base + '/login'); await p.fill('[data-testid=login-username]', 'admin.user'); await p.fill('[data-testid=login-password]', 'x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
    const open = async () => { await p.goto(base + '/home'); await p.waitForTimeout(500); await p.goto(base + T.url); await p.waitForTimeout(300); };
    const settle = (ms = 1500) => p.waitForTimeout(ms);
    const rowCount = () => p.locator(T.rows).locator('visible=true').count();
    const dialog = async () => { const d = p.locator('[role=alertdialog]:visible'); return (await d.count()) ? (await d.first().innerText()).replace(/\s+/g, ' ').slice(0, 120) : null; };
    const closeDlg = async () => { const c = p.locator('[data-testid=dlg-close]:visible'); if (await c.count()) { await c.first().click(); await p.waitForTimeout(400); } };
    const pre = `${VP}-${T.id}`;

    // (0) baseline
    mode = 'ok'; await open(); await settle();
    const n0 = await rowCount(); rec('prod', VP, TC, `${T.name}|0 baseline`, 'ตารางมีข้อมูล', `rows=${n0}`, n0 > 0, await shot(p, `${pre}-0-baseline`));

    // (1) slow -> skeleton
    mode = 'slow'; hits.length = 0; await open(); await p.waitForTimeout(1200);
    const sk = p.locator('[data-testid=u-state-loading]:visible'); const skN = await sk.count();
    const skRole = skN ? await sk.first().getAttribute('role') : null; const skCells = skN ? await sk.first().locator('.row').count() : 0;
    const tableVisible = await p.locator(T.rows).locator('visible=true').count();
    rec('prod', VP, TC, `${T.name}|1 slow`, 'แสดง skeleton ระหว่างโหลด (ไม่มีแถวข้อมูล)', `skeleton=${skN} role=${skRole} skelRows=${skCells} dataRows=${tableVisible} reqs=${hits.length}`, skN === 1 && tableVisible === 0, await shot(p, `${pre}-1-skeleton`));
    await p.waitForTimeout(4200); const nAfter = await rowCount();
    rec('prod', VP, TC, `${T.name}|1b slow->loaded`, 'พอโหลดเสร็จ skeleton หาย ข้อมูลแสดง', `skeletonLeft=${await sk.count()} rows=${nAfter}`, (await sk.count()) === 0 && nAfter > 0, await shot(p, `${pre}-1b-loaded`));

    for (const m of ['500', '50001']) {
      // (2) fail -> error + retry
      mode = m; hits.length = 0; await open(); await settle(2500);
      const dlg = await dialog(); const errHead = p.locator('.state.is-error .heading:visible'); const eN = await errHead.count();
      const eText = eN ? (await p.locator('.state.is-error:visible').first().innerText()).replace(/\s+/g, ' ') : null;
      const retry = p.locator('[data-testid=retry-btn]:visible'); const rN = await retry.count();
      const rowsErr = await rowCount(); const first = hits[0]; const nBefore = hits.length;
      await shot(p, `${pre}-2-${m}-error-with-dialog`);
      rec('prod', VP, TC, `${T.name}|2 fail ${m}`, 'แสดง error state + ปุ่ม retry', `errorState=${eN} text="${eText}" retryBtn=${rN} dataRows=${rowsErr} reqs=${nBefore}`, eN === 1 && rN === 1 && rowsErr === 0, `${pre}-2-${m}-error-with-dialog.png`);
      rec('prod', VP, TC, `${T.name}|2 fail ${m} fact`, '(ข้อเท็จจริง ERR-03: ไม่นับ fail) dialog กลางซ้อนกับ error state', `dialog=${dlg === null ? 'none' : JSON.stringify(dlg)}`, true, null);
      await closeDlg(); await shot(p, `${pre}-2-${m}-error-dialog-closed`);
      // retry while still failing -> same request again
      hits.length = 0; await retry.first().click(); await settle(1500);
      const dlg2 = await dialog(); const sameFail = hits.length >= 1 && hits.every((h) => h.method === first.method && h.url === first.url && JSON.stringify(h.body) === JSON.stringify(first.body));
      rec('prod', VP, TC, `${T.name}|2b retry(still ${m})`, 'กด retry แล้วเรียก API เดิมซ้ำ (method/URL/body เดิม)', `newReqs=${hits.length} ${hits[0]?.method} ${hits[0]?.url} same=${sameFail} errorStillShown=${await errHead.count()} dialogAgain=${dlg2 !== null}`, sameFail && (await errHead.count()) === 1, await shot(p, `${pre}-2b-${m}-retry-still-failing`));
      await closeDlg();
      // recover
      mode = 'ok'; hits.length = 0; await retry.first().click(); await settle(1800);
      const nRec = await rowCount(); const sameOk = hits.length === 1 && hits[0].method === first.method && hits[0].url === first.url && JSON.stringify(hits[0].body) === JSON.stringify(first.body);
      rec('prod', VP, TC, `${T.name}|2c retry->recovered (${m})`, 'mock กลับปกติ แล้วกด retry: เรียก API เดิมซ้ำ และข้อมูลแสดง', `newReqs=${hits.length} same=${sameOk} errorLeft=${await errHead.count()} rows=${nRec} dialog=${await dialog()}`, sameOk && nRec > 0 && (await errHead.count()) === 0, await shot(p, `${pre}-2c-${m}-recovered`));
      await closeDlg();
    }

    // (3) empty
    mode = 'empty'; await open(); await settle(1800);
    const txt = (await p.locator('.content:visible, body').first().innerText()).replace(/\s+/g, ' ');
    const hasNDA = /No Data Available/.test(txt); const footer = /Showing \d+ to \d+ of \d+ entries/.exec(txt);
    const emptyBox = await p.locator(`[data-testid=${T.emptyTid}]:visible`).count();
    const headings = await p.locator('.state .heading:visible').allInnerTexts();
    const addRole = await p.locator('[data-testid=empty-add-role]:visible').count(); const addUser = await p.locator('[data-testid=empty-add-user]:visible, [data-testid=add-user]:visible').count();
    const pg = await p.locator('.p-paginator:visible').count(); const tabCount = T.tab || T.id === 'system' ? await p.locator('[data-testid^=count-]').allInnerTexts() : null;
    rec('prod', VP, TC, `${T.name}|3 empty`, 'API ตอบว่าง → "No Data Available"', `NoDataAvailable=${hasNDA} headings=${JSON.stringify(headings)} box(${T.emptyTid})=${emptyBox} footer="${footer ? footer[0] : null}" paginator=${pg} addRoleBtn=${addRole} addUserBtn=${addUser} tabCounts=${JSON.stringify(tabCount)}`, hasNDA, await shot(p, `${pre}-3-empty`));
    if (T.id === 'roles') {
      if (addRole) { await p.click('[data-testid=empty-add-role]'); await p.waitForTimeout(1200); const u = H.rel(p); rec('prod', VP, TC, 'Roles|3b empty Add role', 'ปุ่ม Add role (empty-add-role) พาไป roles/new', `url=${u}`, /\/roles\/new$/.test(u.split('#')[0]), await shot(p, `${pre}-3b-add-role-target`)); }
      else rec('prod', VP, TC, 'Roles|3b empty Add role', 'ปุ่ม Add role (empty-add-role)', 'ไม่พบปุ่ม', false, null);
    }

    // (4) search/filter no match -> message + Reset
    mode = 'ok'; await open(); await settle(1500);
    const total = await rowCount();
    await p.fill('input[type=search]:visible', 'zzzz-no-such-qa'); await p.waitForTimeout(900);
    const t2 = (await p.locator('body').innerText()).replace(/\s+/g, ' '); const m2 = new RegExp(`No ${T.noun} matches`).test(t2);
    const resetBtn = p.locator('[data-testid=empty-reset]:visible'); const rb = await resetBtn.count(); const rowsNow = await rowCount();
    const msgText = rb ? (await p.locator('[data-testid=table-empty]:visible').first().innerText()).replace(/\s+/g, ' ') : null;
    rec('prod', VP, TC, `${T.name}|4 filter no match`, `ค้นหาไม่เจอ → "No ${T.noun} matches…" + ปุ่ม Reset filters`, `msg="${msgText}" noun-ok=${m2} resetBtn=${rb} rows=${rowsNow}`, m2 && rb === 1 && rowsNow === 0, await shot(p, `${pre}-4-no-match`));
    if (rb) { await resetBtn.first().click(); await p.waitForTimeout(800); const back = await rowCount(); const sv = await p.inputValue('input[type=search]:visible');
      rec('prod', VP, TC, `${T.name}|4b Reset filters`, 'กด Reset filters แล้วรายการกลับมา', `rows=${back} (เดิม ${total}) search="${sv}"`, back === total && back > 0, await shot(p, `${pre}-4b-after-reset`)); }
    console.log(T.id, 'console errors:', JSON.stringify([...new Set(msgs)].slice(0, 4)));
    await ctx.close();
  }
  save(); await b.close();
})();
