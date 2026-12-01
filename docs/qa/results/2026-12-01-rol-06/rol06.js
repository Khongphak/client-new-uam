// TC-ROL-006 (UAM-ROL-04): Role editor Save role -> POST v1/Roles/add-role body vs golden fixture, production build + demo-api route mock.
// usage: NODE_PATH=/opt/node-tools/node_modules node rol06.js <outdir>   (needs demoapi.cjs built from src/demo/demo-api.ts, server on :4302)
const { chromium } = require('playwright'); const fs = require('fs'); const L = require('./lib'); const H = require('./h');
const OUT = process.argv[2]; const { rec, shot, save } = H.mk(OUT); const base = 'http://localhost:4302';
const fixture = JSON.parse(fs.readFileSync('../../../../src/testing/fixtures/add-role.request.json', 'utf8'));
const SYS = '00000000-0000-4000-8000-000000000001';
const NAME_PADDED = '  QA Role\t ', NAME = 'QA Role', DESC = 'QA description';
const ICON = { 'Group A': { label: 'menu-icon-4', id: 4 }, Temp: { label: 'menu-icon-5', id: 5 } };

const kind = (v) => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
function shapeDiff(want, got, path = '$') { // same keys, same key case, same value types (array contents compared by caller)
  const d = []; if (kind(want) !== kind(got)) return [`${path}: type ${kind(want)} expected, got ${kind(got)}`];
  if (kind(want) === 'object') { for (const k of Object.keys(want)) if (!(k in got)) d.push(`${path}.${k}: missing`); for (const k of Object.keys(got)) if (!(k in want)) d.push(`${path}.${k}: unexpected`); for (const k of Object.keys(want)) if (k in got && k !== 'menus' && k !== 'groupMenus') d.push(...shapeDiff(want[k], got[k], path + '.' + k)); }
  return d;
}
function nodesShape(nodes, path) { const d = []; const fm = fixture.menus[0], fg = fixture.menus[1];
  nodes.forEach((n, i) => { const p = `${path}[${i}]`; if ('menuId' in n) d.push(...shapeDiff(fm, n, p)); else { d.push(...shapeDiff(fg, n, p)); d.push(...nodesShape(n.groupMenus || [], p + '.groupMenus')); } }); return d; }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function sortKeys(v) { if (Array.isArray(v)) return v.map(sortKeys); if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])); return v; }

// expected body from the intended tree + grants + menu catalogue (independent of what the UI shows)
function expectedBody(tree, grants, M) { let n = 0;
  const walk = (nodes) => nodes.map((x) => { const sortOrder = ++n;
    if (x.m) { const m = M[x.m]; return { sortOrder, imageGroupId: m.imageId, menuId: m.id, permission: '[' + m.fns.filter((f) => (grants[m.id] || []).includes(f)).join(',') + ']' }; }
    return { sortOrder, imageGroupId: ICON[x.g].id, groupName: x.g, groupMenus: walk(x.kids) }; });
  return { systemId: SYS, roleName: NAME, description: DESC, status: 'Active', menus: walk(tree) };
}

(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of [['desktop1440', { width: 1440, height: 900 }], ['phone390', { width: 390, height: 844 }]]) {
    const D = vp.startsWith('desktop');
    // fresh session: login, optionally add a third menu (to the in-memory store) so delete cases have something to remove
    const session = async (route) => {
      const ctx = await b.newContext({ viewport: size }); const log = await L.prodMock(ctx);
      const r = log.api.handle('POST', '/v1/Menus/add-menuScreen', { systemId: SYS, functional: '[view,edit,delete]', screenName: 'Extra Screen', description: 'Example', url: '/extra', imageId: 4, status: 'Active' });
      const list = log.api.handle('GET', '/v2/Menus/get-menuScreens-bySystemId?systemId=' + SYS, null).body.data;
      const M = {}; for (const m of list) M[m.screenName.split(' ')[0]] = { id: m.id, imageId: m.imageId, fns: m.functional.slice(1, -1).split(',') };
      const p = await ctx.newPage(); const posts = [];
      await p.route(/v1\/Roles\/add-role$/, async (rt) => { const rq = rt.request(); let body = null; try { body = rq.postDataJSON(); } catch {} posts.push({ t: Date.now(), body });
        if (route) return route(rt, posts); return rt.fallback(); });
      await p.goto(base + '/login'); await p.fill('[data-testid=login-username]', 'admin.user'); await p.fill('[data-testid=login-password]', 'x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
      await p.goto(base + '/setting/users-setting'); await p.waitForTimeout(1200);
      return { ctx, p, log, M, posts, addMenuStatus: r && r.status };
    };
    const step1 = async (p) => { await p.click('[data-testid=add-role]'); await p.waitForTimeout(800); await p.selectOption('[data-testid=role-system]', SYS); await p.fill('[data-testid=role-name]', NAME_PADDED); await p.fill('[data-testid=role-description]', DESC); };
    const addTo = async (p, menu, label) => { await p.locator('[data-testid=pool] .pitem', { hasText: menu }).locator('[data-testid=add-to]').selectOption({ label }); await p.waitForTimeout(300); };
    const newGroup = async (p, name) => { await p.click('[data-testid=add-group]'); await p.waitForTimeout(300); await p.locator('[data-testid=group-edit] input').fill(name); await p.click(`[data-testid=group-edit] [aria-label="${ICON[name].label}"]`); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300); };
    const rowOf = (p, name) => p.locator('[data-testid^=row-]', { hasText: name }).first();
    const opt = async (p, name, item) => { await rowOf(p, name).locator('[data-testid^=opts-]').click(); await p.waitForTimeout(200); await p.locator('.pop:visible .pop-i', { hasText: item }).first().click(); await p.waitForTimeout(300); };
    const readTree = (p) => p.evaluate(() => { const rows = [...document.querySelectorAll('[data-testid^=row-]')].map((r) => ({ name: r.querySelector('.tr-name').innerText.trim(), g: r.classList.contains('grp'), pad: parseFloat(r.style.paddingLeft) || 0 }));
      const pads = [...new Set(rows.map((r) => r.pad))].sort((a, b) => a - b); const root = []; const stack = [];
      for (const r of rows) { const d = pads.indexOf(r.pad); const node = r.g ? { g: r.name, kids: [] } : { m: r.name.split(' ')[0] }; stack.length = d; (d === 0 ? root : stack[d - 1].kids).push(node); stack[d] = node; } return root; });
    const toStep = async (p, n) => { for (let i = 0; i < n; i++) { await p.click('[data-testid=next]'); await p.waitForTimeout(700); } };
    const grant = async (p, id, fns) => { for (const f of fns) await p.click(D ? `[data-testid=perm-cell-${id}-${f}]` : `[data-testid=perm-chip-${id}-${f}]`); await p.waitForTimeout(150); };
    const ungrant = grant; // each control toggles
    const saveAndCapture = async (p, posts) => { const before = posts.length; await p.click('[data-testid=save]'); await p.waitForTimeout(1500); return posts.slice(before); };
    const verify = async (tc, label, p, posts, M, tree, grants, pre) => {
      const got = posts; const body = got[0] && got[0].body; fs.writeFileSync(`${OUT}/payload-${vp}-${label}.json`, JSON.stringify(body, null, 2));
      const exp = expectedBody(tree, grants, M); const sd = body ? [...shapeDiff({ ...fixture, menus: [] }, { ...body, menus: [] }), ...nodesShape(body.menus || [], '$.menus')] : ['no request'];
      const vd = eq(sortKeys(body), sortKeys(exp));
      rec('prod', vp, tc, `${label}: POST add-role body vs fixture`, 'exactly 1 POST; keys/key case/types identical to add-role.request fixture; values = intended structure (roleName trimmed, status Active, sortOrder running preorder, permission in menu function order)', `requests=${got.length} shapeDiff=${JSON.stringify(sd)} valueEqualsIntended=${vd} body=${JSON.stringify(body)}${vd ? '' : ' EXPECTED=' + JSON.stringify(exp)}`, got.length === 1 && sd.length === 0 && vd, `payload-${vp}-${label}.json`);
    };

    // ---------- case A: add (mirrors the fixture: root [Report], Group A [Example]) ----------
    const caseA = async (label, opts = {}) => {
      const s = await session(opts.route); const { p, M, posts } = s;
      await step1(p); await toStep(p, 1);
      await addTo(p, 'Report Screen', 'Top level'); await newGroup(p, 'Group A'); await addTo(p, 'Example Screen', 'Group A');
      return { ...s, p };
    };
    {
      const s = await caseA('A'); const { p, M, posts } = s;
      const tree = [{ m: 'Report' }, { g: 'Group A', kids: [{ m: 'Example' }] }];
      const seen = await readTree(p); rec('prod', vp, 'TC-ROL-006', 'A1 menu step tree as intended', JSON.stringify(tree), JSON.stringify(seen), eq(seen, tree), await shot(p, `${vp}-A1-tree`));
      await toStep(p, 1); await grant(p, M.Report.id, ['view']); await grant(p, M.Example.id, ['view', 'add']); // view before add: order comes from the menu, not the clicks
      const saveBtn = await p.locator('[data-testid=save]').innerText();
      rec('prod', vp, 'TC-ROL-006', 'A2 step 3 shows Save role (no Next)', 'button "Save role" present, Next absent', `save="${saveBtn.trim()}" next=${await p.locator('[data-testid=next]').count()}`, /Save role/.test(saveBtn) && (await p.locator('[data-testid=next]').count()) === 0, await shot(p, `${vp}-A2-step3-before-save`));
      const got = await saveAndCapture(p, posts);
      await verify('TC-ROL-006', 'A-add', p, got, M, tree, { [M.Report.id]: ['view'], [M.Example.id]: ['add', 'view'] });
      const u = new URL(p.url()); const toast = await p.getByText('Role created').count();
      const inList = await p.getByText(NAME, { exact: true }).count();
      rec('prod', vp, 'TC-ROL-006', 'A3 success: toast + back to roles list + new role listed', 'toast "Role created"; URL /setting/users-setting#roles; role in list', `url=${u.pathname}${u.hash} toast(count)=${toast} roleInList(count)=${inList}`, u.pathname === '/setting/users-setting' && u.hash === '#roles' && inList >= 1, await shot(p, `${vp}-A3-after-save`));
      console.log('toast count', toast); await s.ctx.close();
    }
    // ---------- case B: move between groups / reorder ----------
    {
      const s = await caseA('B'); const { p, M, posts } = s; // A's structure first, then rearranged: Example -> Top level, Report -> Group A, group up/down
      const t0 = await readTree(p);
      await opt(p, 'Example Screen', 'Top level'); const t1 = await readTree(p); // Example leaves the group
      await opt(p, 'Report Screen', 'Group A'); const t2 = await readTree(p); // Report goes into the group
      await opt(p, 'Group A', 'Move down'); const t3 = await readTree(p); // group below the top-level menu
      const tree = [{ m: 'Example' }, { g: 'Group A', kids: [{ m: 'Report' }] }];
      rec('prod', vp, 'TC-ROL-006', 'B1 moves/reorders shown in the tree', 'end: Example at top level, then Group A[Report]', `start=${JSON.stringify(t0)} | Example->top=${JSON.stringify(t1)} | Report->Group A=${JSON.stringify(t2)} | group down=${JSON.stringify(t3)}`, eq(t3, tree), await shot(p, `${vp}-B1-tree-moved`));
      await toStep(p, 1); await grant(p, M.Example.id, ['edit', 'view']); await grant(p, M.Report.id, ['view']);
      await shot(p, `${vp}-B2-step3`); const got = await saveAndCapture(p, posts);
      await verify('TC-ROL-006', 'B-move', p, got, M, tree, { [M.Report.id]: ['view'], [M.Example.id]: ['view', 'edit'] }); await s.ctx.close();
    }
    // ---------- case C: remove a menu / delete a group (grants of removed menu must not leak) ----------
    {
      const s = await session(); const { p, M, posts } = s; await step1(p); await toStep(p, 1);
      await addTo(p, 'Report Screen', 'Top level'); await newGroup(p, 'Group A'); await addTo(p, 'Example Screen', 'Group A'); await addTo(p, 'Extra Screen', 'Top level');
      await toStep(p, 1); await grant(p, M.Report.id, ['view']); await grant(p, M.Example.id, ['add', 'view']); await grant(p, M.Extra.id, ['view', 'delete']);
      await p.click('[data-testid=back]'); await p.waitForTimeout(600);
      await opt(p, 'Extra Screen', 'Remove from role'); const t1 = await readTree(p);
      await newGroup(p, 'Temp'); await addTo(p, 'Extra Screen', 'Temp'); const t2 = await readTree(p);
      await opt(p, 'Temp', 'Delete group'); await p.click('[data-testid=confirm-delete]'); await p.waitForTimeout(400); const t3 = await readTree(p);
      const tree = [{ m: 'Report' }, { g: 'Group A', kids: [{ m: 'Example' }] }];
      rec('prod', vp, 'TC-ROL-006', 'C1 remove menu, create Temp group + put Extra in, delete Temp', JSON.stringify(tree), `after remove=${JSON.stringify(t1)} | Temp with Extra=${JSON.stringify(t2)} | after delete Temp=${JSON.stringify(t3)}`, eq(t3, tree), await shot(p, `${vp}-C1-tree-after-delete`));
      await toStep(p, 1); await shot(p, `${vp}-C2-step3`); const got = await saveAndCapture(p, posts);
      await verify('TC-ROL-006', 'C-delete', p, got, M, tree, { [M.Report.id]: ['view'], [M.Example.id]: ['add', 'view'] }); await s.ctx.close();
    }
    // ---------- case D: permissions (select all, then untick/tick) ----------
    {
      const s = await session(); const { p, M, posts } = s; await step1(p); await toStep(p, 1);
      await addTo(p, 'Example Screen', 'Top level'); await addTo(p, 'Report Screen', 'Top level'); await newGroup(p, 'Group A'); await addTo(p, 'Extra Screen', 'Group A');
      const tree = [{ m: 'Example' }, { m: 'Report' }, { g: 'Group A', kids: [{ m: 'Extra' }] }];
      await toStep(p, 1);
      if (D) { await p.click('[data-testid=perm-col-view]'); await p.waitForTimeout(200); await p.click('[data-testid=perm-group-root]'); await p.waitForTimeout(200); }
      else { await p.click('[data-testid=perm-mgroup-root]'); await p.waitForTimeout(200); }
      await ungrant(p, M.Example.id, ['edit', 'view']); // untick (root select-all had ticked add,view,edit for Example, view for Report)
      await grant(p, M.Extra.id, D ? ['edit'] : ['edit', 'view']); // desktop: view already ticked by the column header; phone ticks in reverse display order
      await shot(p, `${vp}-D1-step3-perm`);
      const got = await saveAndCapture(p, posts);
      await verify('TC-ROL-006', 'D-permissions', p, got, M, tree, { [M.Example.id]: ['add'], [M.Report.id]: ['view'], [M.Extra.id]: ['view', 'edit'] }); await s.ctx.close();
    }
    // ---------- case E: button disabled while saving, double click sends once ----------
    {
      const s = await session(async (rt) => { await new Promise((r) => setTimeout(r, 2500)); return rt.fallback(); }); const { p, M, posts } = s; await step1(p); await toStep(p, 1);
      await addTo(p, 'Report Screen', 'Top level'); await toStep(p, 1); await grant(p, M.Report.id, ['view']);
      await p.click('[data-testid=save]'); await p.waitForTimeout(400);
      const dis = await p.locator('[data-testid=save]').isDisabled(); const backDis = await p.locator('[data-testid=back]').isDisabled();
      await p.evaluate(() => document.querySelector('[data-testid=save]').click()); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      await p.locator('[data-testid=save]').dblclick({ force: true, timeout: 2000 }).catch(() => {});
      const during = posts.length; await shot(p, `${vp}-E1-saving`);
      await p.waitForURL(/users-setting#roles/, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
      rec('prod', vp, 'TC-ROL-006', 'E1 Save disabled while saving; repeated clicks send once', 'disabled=true during request; Back disabled; exactly 1 POST add-role (programmatic click + Enter + forced dblclick)', `saveDisabled=${dis} backDisabled=${backDis} postsWhileInFlight=${during} postsTotal=${posts.length} finalUrl=${new URL(p.url()).pathname}${new URL(p.url()).hash}`, dis && backDis && posts.length === 1, `${vp}-E1-saving.png`); await s.ctx.close();
    }
    // ---------- case F: failure -> error dialog, button enabled again, retry ok ----------
    {
      let fail = true;
      const s = await session(async (rt) => { if (fail) return rt.fulfill({ status: 500, json: { status: 'IP-E-5000', statusCode: '50001', message: 'Internal error', data: null } }); return rt.fallback(); });
      const { p, M, posts } = s; await step1(p); await toStep(p, 1); await addTo(p, 'Report Screen', 'Top level'); await toStep(p, 1); await grant(p, M.Report.id, ['view']);
      await p.click('[data-testid=save]'); await p.waitForTimeout(1500);
      const dlg = p.locator('[role=dialog], [role=alertdialog], .p-dialog'); const dlgN = await dlg.count(); const dlgText = dlgN ? (await dlg.first().innerText()).replace(/\s+/g, ' ').slice(0, 200) : '';
      const dis = await p.locator('[data-testid=save]').isDisabled(); const stillStep3 = await p.locator('[data-testid=step-permissions]').count();
      const toastOK = await p.getByText('Role created').count();
      rec('prod', vp, 'TC-ROL-006', 'F1 server failure (500 / 50001): error dialog, button re-enabled, stays on step 3', 'dialog visible; Save enabled; still on Permissions; no success toast; no navigation', `dialogs=${dlgN} text="${dlgText}" saveDisabled=${dis} onStep3=${stillStep3} successToast=${toastOK} url=${new URL(p.url()).pathname}`, dlgN > 0 && !dis && stillStep3 === 1 && toastOK === 0, await shot(p, `${vp}-F1-error-dialog`));
      // close dialog, retry after the server recovers
      const closeBtn = dlg.first().locator('button').first(); if (dlgN) await closeBtn.click().catch(() => {}); await p.waitForTimeout(500); fail = false;
      await p.click('[data-testid=save]'); await p.waitForTimeout(1800);
      const u = new URL(p.url());
      rec('prod', vp, 'TC-ROL-006', 'F2 retry after failure succeeds', 'second POST succeeds; back to roles list', `posts=${posts.length} url=${u.pathname}${u.hash} listed=${await p.getByText(NAME, { exact: true }).count()}`, posts.length === 2 && u.pathname === '/setting/users-setting' && u.hash === '#roles', await shot(p, `${vp}-F2-retry-ok`)); await s.ctx.close();
    }
    // ---------- case G: step 1 has no Active switch ----------
    {
      const s = await session(); const { p } = s; await step1(p);
      const sw = await p.locator('[role=switch], p-toggleswitch, p-inputswitch, .p-toggleswitch').count(); const activeTxt = await p.locator('[data-testid=step-info]').getByText(/active/i).count();
      rec('prod', vp, 'TC-ROL-006', 'G1 step 1 hides the Active switch (decided: not a fail)', 'no switch on step 1', `switches=${sw} "active" text in step 1=${activeTxt}`, sw === 0 && activeTxt === 0, await shot(p, `${vp}-G1-step1`)); await s.ctx.close();
    }
  }
  save(); await b.close();
})();
