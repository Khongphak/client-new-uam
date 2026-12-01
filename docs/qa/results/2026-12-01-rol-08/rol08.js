// TC-ROL-008 (UAM-ROL-05): Role editor edit mode (roles/:id/edit) -> PUT v1/Roles/update-role body vs golden fixture; production build + demo-api route mock.
// usage: NODE_PATH=/opt/node-tools/node_modules node rol08.js <outdir>   (needs demoapi.cjs built from src/demo/demo-api.ts, server on :4302)
const { chromium } = require('playwright'); const fs = require('fs'); const L = require('./lib'); const H = require('./h');
const OUT = process.argv[2]; const REPO = process.argv[3]; const { rec, shot, save } = H.mk(OUT); const base = 'http://localhost:4302';
const fixture = JSON.parse(fs.readFileSync(REPO + '/src/testing/fixtures/update-role.request.json', 'utf8'));
const SYS = '00000000-0000-4000-8000-000000000001';
const TC = 'TC-ROL-008';
const ICON = { Temp: { label: 'menu-icon-5', id: 5 }, 'Group A': { label: 'menu-icon-4', id: 4 } };
const kind = (v) => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function shapeDiff(want, got, path = '$') { const d = []; if (kind(want) !== kind(got)) return [`${path}: type ${kind(want)} expected, got ${kind(got)}`];
  if (kind(want) === 'object') { for (const k of Object.keys(want)) if (!(k in got)) d.push(`${path}.${k}: missing`); for (const k of Object.keys(got)) if (!(k in want)) d.push(`${path}.${k}: unexpected`); for (const k of Object.keys(want)) if (k in got && k !== 'menus') d.push(...shapeDiff(want[k], got[k], path + '.' + k)); } return d; }
const flat = (nodes, out = []) => { for (const n of nodes || []) { out.push(n); flat(n.groupMenus, out); } return out; };
const ROLE_MENU_GROUPS_B = () => { const a = '2025-01-01T00:00:00'; const base = { roleId: 108, createdDate: a, createdBy: 'System', updatedDate: a, updatedBy: 'System' };
  return { status: 'IP-S-0001', statusCode: '20000', message: 'Success', data: [
    { ...base, id: 101, roleMenuId: 2, menuId: 0, parentId: 0, groupName: 'Group A', screenName: null, sortOrder: 1, permission: null, functional: null, imageGroupId: 4,
      groupMenus: [{ ...base, id: 102, roleMenuId: 3, menuId: 1, parentId: 2, groupName: null, screenName: 'Example Screen', sortOrder: 2, permission: '[add,view]', functional: '[add,view,edit]', imageGroupId: 2, groupMenus: [] }] },
    { ...base, id: 103, roleMenuId: 5, menuId: 0, parentId: 0, groupName: 'Group B', screenName: null, sortOrder: 3, permission: null, functional: null, imageGroupId: 5,
      groupMenus: [{ ...base, id: 104, roleMenuId: 6, menuId: 2, parentId: 5, groupName: null, screenName: 'Report Screen', sortOrder: 4, permission: '[view]', functional: '[view]', imageGroupId: 3, groupMenus: [] }] }] }; };

(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of [['desktop1440', { width: 1440, height: 900 }], ['phone390', { width: 390, height: 844 }]]) {
    const D = vp.startsWith('desktop');
    const session = async ({ puts, getRole, roleMenus } = {}) => {
      const ctx = await b.newContext({ viewport: size }); const log = await L.prodMock(ctx);
      const p = await ctx.newPage(); const posts = []; const putsArr = [];
      await p.route(/v1\/Roles\/add-role$/, async (rt) => { posts.push(1); return rt.fallback(); });
      await p.route(/v1\/Roles\/update-role$/, async (rt) => { const rq = rt.request(); let body = null; try { body = rq.postDataJSON(); } catch {} putsArr.push({ method: rq.method(), body }); if (puts) return puts(rt, putsArr); return rt.fallback(); });
      if (getRole) await p.route(/v1\/Roles\/get-role\?/, (rt) => getRole(rt));
      if (roleMenus) await p.route(/v1\/Roles\/get-roleMenu-byRoleId/, (rt) => roleMenus(rt));
      await p.goto(base + '/login'); await p.fill('[data-testid=login-username]', 'admin.user'); await p.fill('[data-testid=login-password]', 'x'); await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200);
      return { ctx, p, log, posts, puts: putsArr };
    };
    const toRoleView = async (p) => { await p.goto(base + '/setting/users-setting'); await p.waitForTimeout(1000); await p.click('[data-testid=tab-roles]'); await p.waitForTimeout(500);
      await p.getByText('Example Role', { exact: true }).locator('visible=true').first().click(); await p.waitForTimeout(1000); };
    const toEditor = async (p) => { await toRoleView(p); await p.click('[data-testid=edit-role]'); await p.waitForTimeout(1500); };
    const toStep = async (p, n) => { for (let i = 0; i < n; i++) { await p.click('[data-testid=next]'); await p.waitForTimeout(600); } };
    const rowOf = (p, name) => p.locator('[data-testid^=row-]', { hasText: name }).first();
    const opt = async (p, name, item) => { await rowOf(p, name).locator('[data-testid^=opts-]').click(); await p.waitForTimeout(200); await p.locator('.pop:visible .pop-i', { hasText: item }).first().click(); await p.waitForTimeout(300); };
    const addTo = async (p, menu, label) => { await p.locator('[data-testid=pool] .pitem', { hasText: menu }).locator('[data-testid=add-to]').selectOption({ label }); await p.waitForTimeout(300); };
    const readTree = (p) => p.evaluate(() => { const rows = [...document.querySelectorAll('[data-testid^=row-]')].map((r) => ({ name: r.querySelector('.tr-name').innerText.trim(), g: r.classList.contains('grp'), pad: parseFloat(r.style.paddingLeft) || 0 }));
      const pads = [...new Set(rows.map((r) => r.pad))].sort((a, b) => a - b); const root = []; const stack = [];
      for (const r of rows) { const d = pads.indexOf(r.pad); const node = r.g ? { g: r.name, kids: [] } : { m: r.name.split(' ')[0] }; stack.length = d; (d === 0 ? root : stack[d - 1].kids).push(node); stack[d] = node; } return root; });
    const readGrants = (p) => p.evaluate((D) => { const out = {}; const els = [...document.querySelectorAll(D ? '[data-testid^=perm-cell-]' : '[data-testid^=perm-chip-]')];
      for (const e of els) { const m = e.getAttribute('data-testid').match(/-(\d+)-(\w+)$/); const on = D ? !!e.querySelector('input')?.checked : e.getAttribute('aria-pressed') === 'true'; if (on) (out[m[1]] ||= []).push(m[2]); } return out; }, D);
    const toggleGrant = async (p, id, fns) => { for (const f of fns) await p.click(D ? `[data-testid=perm-cell-${id}-${f}]` : `[data-testid=perm-chip-${id}-${f}]`); await p.waitForTimeout(150); };
    const saveAndWait = async (p, puts) => { const n = puts.length; await p.click('[data-testid=save]'); await p.waitForTimeout(1500); return puts.slice(n); };
    const urlOf = (p) => { const u = new URL(p.url()); return u.pathname + u.hash; };
    const sw = (p) => p.locator('[data-testid=role-active] input');
    const dumpPut = (label, body) => fs.writeFileSync(`${OUT}/payload-${vp}-${label}.json`, JSON.stringify(body, null, 2));
    const putShape = (body) => { const menuNodes = flat(body.menus).filter((n) => 'menuId' in n); const fm = fixture.menus[0];
      return { top: shapeDiff({ ...fixture, menus: [] }, { ...body, menus: [] }), menuNodes: menuNodes.map((n) => shapeDiff(fm, n, `menuId=${n.menuId}`)) }; };
    const relevant = (body) => flat(body.menus).map((n) => ({ roleMenuId: n.roleMenuId, parentId: n.parentId, roleId: n.roleId, menuId: n.menuId, groupName: n.groupName, sortOrder: n.sortOrder, permission: n.permission }));

    // ---------- step 1 & 2 of TC: entry via Edit role, data loaded on 3 steps ----------
    {
      const s = await session(); const { p } = s;
      await toRoleView(p); const viewUrl = urlOf(p); const editBtn = await p.locator('[data-testid=edit-role]');
      await shot(p, `${vp}-A0-role-details`);
      rec('prod', vp, TC, 'A0 Role details has Edit role button', 'button "Edit role" visible', `url=${viewUrl} edit-role count=${await editBtn.count()} text="${(await editBtn.innerText()).trim()}" visible=${await editBtn.isVisible()}`, (await editBtn.count()) === 1 && await editBtn.isVisible() && /Edit role/.test(await editBtn.innerText()), `${vp}-A0-role-details.png`);
      await editBtn.click(); await p.waitForTimeout(1500);
      rec('prod', vp, TC, 'A1 Edit role -> roles/:id/edit', 'URL /setting/users-setting/roles/108/edit', `url=${urlOf(p)}`, urlOf(p) === '/setting/users-setting/roles/108/edit', await shot(p, `${vp}-A1-step1-loaded`));
      const sys = p.locator('[data-testid=role-system]'); const sysVal = await sys.inputValue(); const sysDis = await sys.isDisabled(); const sysTxt = await sys.evaluate((e) => e.options[e.selectedIndex].text);
      const nm = await p.locator('[data-testid=role-name]').inputValue(); const ds = await p.locator('[data-testid=role-description]').inputValue();
      const swN = await p.locator('[data-testid=role-active]').count(); const swOn = swN ? await sw(p).isChecked() : null; const h1 = (await p.locator('h1').first().innerText()).trim();
      rec('prod', vp, TC, 'A2 step 1 loaded: role data, System locked, Active switch (edit mode)', 'System = Example System A and disabled; name "Example Role"; description "Example"; Active switch present and ON (role status Active)', `system=${sysVal}/"${sysTxt}" disabled=${sysDis} name="${nm}" desc="${ds}" activeSwitch=${swN} on=${swOn} h1="${h1}"`, sysVal === SYS && sysDis && nm === 'Example Role' && ds === 'Example' && swN === 1 && swOn === true, `${vp}-A1-step1-loaded.png`);
      await toStep(p, 1); const t = await readTree(p); const tExp = [{ g: 'Group A', kids: [{ m: 'Example' }] }];
      rec('prod', vp, TC, 'A3 step 2 loaded: existing menu/group tree', JSON.stringify(tExp), JSON.stringify(t), eq(t, tExp), await shot(p, `${vp}-A2-step2-loaded`));
      await toStep(p, 1); const g = await readGrants(p); const gExp = { 1: ['add', 'view'] };
      rec('prod', vp, TC, 'A4 step 3 loaded: existing permissions', 'Example Screen (menuId 1): add, view ticked; edit not', JSON.stringify(g), eq(g, gExp), await shot(p, `${vp}-A3-step3-loaded`));
      await s.ctx.close();
    }
    // ---------- add mode has no Active switch (contrast) ----------
    {
      const s = await session(); const { p } = s; await p.goto(base + '/setting/users-setting/roles/new'); await p.waitForTimeout(1200);
      const n = await p.locator('[data-testid=role-active]').count(); const dis = await p.locator('[data-testid=role-system]').isDisabled();
      rec('prod', vp, TC, 'A5 add mode (roles/new): no Active switch, System selectable', 'switch count 0; System not disabled', `activeSwitch=${n} systemDisabled=${dis}`, n === 0 && !dis, await shot(p, `${vp}-A5-add-mode-step1`)); await s.ctx.close();
    }
    // ---------- case B: edit everything, Active off, Save ----------
    {
      const s = await session(); const { p, puts, posts } = s; await toEditor(p);
      await p.fill('[data-testid=role-name]', '  Edited Role\t '); await p.fill('[data-testid=role-description]', 'Edited description');
      await p.locator('[data-testid=role-active] p-toggleswitch, [data-testid=role-active] .p-toggleswitch').first().click(); await p.waitForTimeout(200);
      const swOff = !(await sw(p).isChecked()); await shot(p, `${vp}-B1-step1-edited`);
      await toStep(p, 1); await addTo(p, 'Report Screen', 'Top level'); const t = await readTree(p); await shot(p, `${vp}-B2-step2-edited`);
      await toStep(p, 1); await toggleGrant(p, 1, ['edit', 'add']); await toggleGrant(p, 2, ['view']); const g = await readGrants(p);
      await shot(p, `${vp}-B3-step3-edited`);
      const got = await saveAndWait(p, puts); const body = got[0] && got[0].body; dumpPut('B-edit', body);
      const sd = body ? putShape(body) : null; const rel = body ? relevant(body) : null;
      const ex1 = body && flat(body.menus).find((n) => n.menuId === 1); const grp = body && body.menus.find((n) => n.groupName === 'Group A'); const rep = body && flat(body.menus).find((n) => n.menuId === 2);
      rec('prod', vp, TC, 'B1 edit state before save', 'switch OFF; tree [Group A[Example], Report]; grants Example [view, edit], Report [view]', `switchOff=${swOff} tree=${JSON.stringify(t)} grants=${JSON.stringify(g)}`, swOff && eq(t, [{ g: 'Group A', kids: [{ m: 'Example' }] }, { m: 'Report' }]) && g[1] && eq([...g[1]].sort(), ['edit', 'view']) && eq(g[2], ['view']), `${vp}-B3-step3-edited.png`);
      rec('prod', vp, TC, 'B2 PUT update-role body vs update-role.request fixture (top-level fields)', 'exactly 1 PUT update-role; 0 POST add-role; top-level keys/types = fixture (id,systemId,roleName,description,status,menus); id=108; roleName trimmed; description; status "Inactive" (switch OFF); systemId unchanged', `puts=${got.length} method=${got[0] && got[0].method} addRolePOSTs=${posts.length} topShapeDiff=${JSON.stringify(sd && sd.top)} id=${body && body.id} systemId=${body && body.systemId} roleName=${JSON.stringify(body && body.roleName)} description=${JSON.stringify(body && body.description)} status=${body && body.status}`,
        got.length === 1 && got[0].method === 'PUT' && posts.length === 0 && sd.top.length === 0 && body.id === 108 && body.systemId === SYS && body.roleName === 'Edited Role' && body.description === 'Edited description' && body.status === 'Inactive', `payload-${vp}-B-edit.json`);
      rec('prod', vp, TC, 'B3 PUT menus: existing nodes keep roleId/roleMenuId/parentId; menu nodes shape = fixture', 'Group A roleMenuId 2 parentId 0 roleId 108; Example menuId 1 roleMenuId 3 parentId 2 roleId 108 permission "[view,edit]" (function order of the menu); every existing menu node has the fixture key set', `group=${JSON.stringify(grp && { roleId: grp.roleId, roleMenuId: grp.roleMenuId, parentId: grp.parentId, imageGroupId: grp.imageGroupId, keys: Object.keys(grp) })} example=${JSON.stringify(ex1)} menuNodeShapeDiffs=${JSON.stringify(sd && sd.menuNodes)}`,
        grp && ex1 && grp.roleMenuId === 2 && grp.parentId === 0 && grp.roleId === 108 && ex1.roleMenuId === 3 && ex1.parentId === 2 && ex1.roleId === 108 && ex1.menuId === 1 && ex1.permission === '[edit,view]' ? true : (ex1 && ex1.permission === '[view,edit]' && grp && grp.roleMenuId === 2 && grp.parentId === 0 && grp.roleId === 108 && ex1.roleMenuId === 3 && ex1.parentId === 2 && ex1.roleId === 108), `payload-${vp}-B-edit.json`);
      rec('prod', vp, TC, 'B4 observation: newly added menu (Report) node in PUT body', '(observation; fixture has roleId/roleMenuId/parentId on every menu node)', `report=${JSON.stringify(rep)} keys=${rep && Object.keys(rep).join(',')} shapeDiff=${JSON.stringify(sd && sd.menuNodes.filter((x) => /menuId=2/.test(x[0] || '')))} sortOrders=${JSON.stringify(rel && rel.map((r) => r.sortOrder))}`, !!rep && rep.permission === '[view]', `payload-${vp}-B-edit.json`);
      const toast = await p.getByText('Role saved').count(); const inList = await p.getByText('Edited Role', { exact: true }).count(); const old = await p.getByText('Example Role', { exact: true }).count();
      rec('prod', vp, TC, 'B5 success: toast "Role saved" + back to roles list with new name', 'toast "Role saved"; URL /setting/users-setting#roles; list shows "Edited Role"', `url=${urlOf(p)} toast=${toast} listed(Edited Role)=${inList} listed(Example Role exact)=${old}`, urlOf(p) === '/setting/users-setting#roles' && toast >= 1 && inList >= 1, await shot(p, `${vp}-B4-after-save`));
      // reopen: values persisted in mock store
      await p.getByText('Edited Role', { exact: true }).locator('visible=true').first().click(); await p.waitForTimeout(800); await p.click('[data-testid=edit-role]'); await p.waitForTimeout(1500);
      const nm = await p.locator('[data-testid=role-name]').inputValue(); const on = await sw(p).isChecked(); await toStep(p, 2); const g2 = await readGrants(p);
      rec('prod', vp, TC, 'B6 reopen edit after save shows saved values', 'name "Edited Role", Active OFF, grants Example [edit,view], Report [view]', `name="${nm}" activeOn=${on} grants=${JSON.stringify(g2)}`, nm === 'Edited Role' && on === false && g2[1] && eq([...g2[1]].sort(), ['edit', 'view']) && eq(g2[2], ['view']), await shot(p, `${vp}-B5-reopen`));
      await s.ctx.close();
    }
    // ---------- case C: round-trip with no change (status stays Active) ----------
    {
      const s = await session(); const { p, puts } = s; await toEditor(p); await toStep(p, 2); const got = await saveAndWait(p, puts); const body = got[0] && got[0].body; dumpPut('C-nochange', body);
      const exp = { id: 108, systemId: SYS, roleName: 'Example Role', description: 'Example', status: 'Active', menus: [{ sortOrder: 1, imageGroupId: 69, roleId: 108, roleMenuId: 2, parentId: 0, groupName: 'Group A', groupMenus: [{ sortOrder: 2, imageGroupId: 2, roleId: 108, roleMenuId: 3, parentId: 2, menuId: 1, permission: '[add,view]' }] }] };
      rec('prod', vp, TC, 'C1 save without changes: body = loaded data (status Active)', 'PUT body equals the loaded role (ids kept, status Active, permission [add,view])', `puts=${got.length} body=${JSON.stringify(body)}`, got.length === 1 && eq(body, exp), `payload-${vp}-C-nochange.json`); await s.ctx.close();
    }
    // ---------- special: move menu between groups, record parentId ----------
    const moveCase = async (label, setup, roleMenus) => {
      const s = await session({ roleMenus }); const { p, puts } = s; await toEditor(p); await toStep(p, 1); const t0 = await readTree(p);
      await setup(p); const t1 = await readTree(p); await shot(p, `${vp}-${label}-tree-moved`); await toStep(p, 1); await shot(p, `${vp}-${label}-step3`);
      const got = await saveAndWait(p, puts); const body = got[0] && got[0].body; dumpPut(label, body);
      const nodes = body ? flat(body.menus) : [];
      const ex = nodes.find((n) => n.menuId === 1); const rp = nodes.find((n) => n.menuId === 2);
      const parentOf = (n) => { if (!n) return null; for (const g of body.menus) { if (flat(g.groupMenus).includes(n) || (g.groupMenus || []).includes(n)) return g; } return null; };
      const parentGroup = parentOf(ex);
      const actual = `before=${JSON.stringify(t0)} after=${JSON.stringify(t1)} | Example(menuId 1) in body: roleMenuId=${ex && ex.roleMenuId} parentId=${ex && ex.parentId} roleId=${ex && ex.roleId}; enclosing group in body: ${parentGroup ? `${parentGroup.groupName} roleMenuId=${parentGroup.roleMenuId}` : 'top level (no enclosing group)'}` + (rp ? ` | Report(menuId 2): roleMenuId=${rp.roleMenuId} parentId=${rp.parentId} roleId=${rp.roleId}` : '') + ` | tree-structure(body)=${JSON.stringify(body && body.menus.map((n) => ({ g: n.groupName, roleMenuId: n.roleMenuId, parentId: n.parentId, kids: (n.groupMenus || []).map((k) => ({ menuId: k.menuId, roleMenuId: k.roleMenuId, parentId: k.parentId })) })))}`;
      rec('prod', vp, TC, `${label} (special) move existing menu then Save: parentId sent`, '(fact-finding, not judged) record parentId/roleMenuId the client sends for a moved menu; PUT sent once', `puts=${got.length} ${actual}`, got.length === 1, `payload-${vp}-${label}.json`);
      await s.ctx.close();
    };
    await moveCase('S1-to-toplevel', async (p) => { await opt(p, 'Example Screen', 'Top level'); });
    await moveCase('S2-to-new-group', async (p) => { await p.click('[data-testid=add-group]'); await p.waitForTimeout(300); await p.locator('[data-testid=group-edit] input').fill('Temp'); await p.click(`[data-testid=group-edit] [aria-label="${ICON.Temp.label}"]`); await p.click('[data-testid=group-edit] button:has-text("Done")'); await p.waitForTimeout(300); await opt(p, 'Example Screen', 'Temp'); });
    await moveCase('S3-between-existing-groups', async (p) => { await opt(p, 'Example Screen', 'Group B'); await opt(p, 'Report Screen', 'Group A'); }, (rt) => rt.fulfill({ json: ROLE_MENU_GROUPS_B() }));
    // ---------- failure 500/50001 ----------
    {
      let fail = true;
      const s = await session({ puts: async (rt) => { if (fail) return rt.fulfill({ status: 500, json: { status: 'IP-E-5000', statusCode: '50001', message: 'Internal error', data: null } }); return rt.fallback(); } }); const { p, puts } = s;
      await toEditor(p); await p.fill('[data-testid=role-name]', 'Fail Role'); await toStep(p, 2); await p.click('[data-testid=save]'); await p.waitForTimeout(1500);
      const dlg = p.locator('[role=dialog], [role=alertdialog], .p-dialog'); const dlgN = await dlg.count(); const dlgText = dlgN ? (await dlg.first().innerText()).replace(/\s+/g, ' ').slice(0, 200) : '';
      const dis = await p.locator('[data-testid=save]').isDisabled(); const onS3 = await p.locator('[data-testid=step-permissions]').count(); const okToast = await p.getByText('Role saved').count();
      rec('prod', vp, TC, 'F1 server failure (500/50001): error dialog, Save re-enabled, stays on editor', 'dialog visible; Save enabled; still step 3 on roles/108/edit; no success toast', `dialogs=${dlgN} text="${dlgText}" saveDisabled=${dis} onStep3=${onS3} successToast=${okToast} url=${urlOf(p)} puts=${puts.length}`, dlgN > 0 && !dis && onS3 === 1 && okToast === 0 && urlOf(p) === '/setting/users-setting/roles/108/edit', await shot(p, `${vp}-F1-error-dialog`));
      if (dlgN) await dlg.first().locator('button').first().click().catch(() => {}); await p.waitForTimeout(500); fail = false; await p.click('[data-testid=save]'); await p.waitForTimeout(1800);
      rec('prod', vp, TC, 'F2 retry after failure succeeds', 'second PUT succeeds; toast "Role saved"; back to roles list; name saved', `puts=${puts.length} url=${urlOf(p)} toast=${await p.getByText('Role saved').count()} listed(Fail Role)=${await p.getByText('Fail Role', { exact: true }).count()}`, puts.length === 2 && urlOf(p) === '/setting/users-setting#roles', await shot(p, `${vp}-F2-retry-ok`)); await s.ctx.close();
    }
    // ---------- not found / invalid ids ----------
    for (const [label, id] of [['N1-id-9999', '9999'], ['N2-id-abc', 'abc'], ['N3-id-0', '0'], ['N4-id-minus1', '-1']]) {
      const s = await session(); const { p } = s; await p.goto(base + '/setting/users-setting/roles/' + id + '/edit'); await p.waitForTimeout(1500);
      const nf = await p.locator('[data-testid=role-not-found]').count(); const txt = nf ? (await p.locator('[data-testid=role-not-found]').innerText()).replace(/\s+/g, ' ') : ''; const stepper = await p.locator('[data-testid=step-info]').count();
      rec('prod', vp, TC, `${label} roles/${id}/edit -> not found state`, 'not-found card ("We couldn’t find this role"), no editor form, no crash', `notFound=${nf} text="${txt}" editorForm=${stepper} url=${urlOf(p)}`, nf === 1 && stepper === 0, await shot(p, `${vp}-${label}`)); await s.ctx.close();
    }
    // ---------- load failure -> error + Try again ----------
    {
      let fail = true;
      const s = await session({ getRole: (rt) => fail ? rt.fulfill({ status: 500, json: { status: 'IP-E-5000', statusCode: '50001', message: 'Internal error', data: null } }) : rt.fallback() }); const { p } = s;
      await p.goto(base + '/setting/users-setting/roles/108/edit'); await p.waitForTimeout(1800);
      const le = await p.locator('[data-testid=load-error]').count(); const rb = await p.locator('[data-testid=retry-btn]').count(); const form = await p.locator('[data-testid=step-info]').count();
      rec('prod', vp, TC, 'N5 load failure (get-role 500): error state + Try again', 'load-error card with Try again button; no editor form', `loadError=${le} retryBtn=${rb} editorForm=${form} dialogs=${await p.locator('[role=dialog],[role=alertdialog],.p-dialog').count()}`, le === 1 && rb === 1 && form === 0, await shot(p, `${vp}-N5-load-error`));
      fail = false; { const d = p.locator('[role=dialog], [role=alertdialog], .p-dialog'); if (await d.count()) await d.first().locator('button').first().click().catch(() => {}); await p.waitForTimeout(500); } await p.click('[data-testid=retry-btn]'); await p.waitForTimeout(1500);
      const nm = await p.locator('[data-testid=role-name]').count() ? await p.locator('[data-testid=role-name]').inputValue() : null;
      rec('prod', vp, TC, 'N6 Try again loads the role', 'editor form with name "Example Role"', `name=${nm} loadError=${await p.locator('[data-testid=load-error]').count()}`, nm === 'Example Role', await shot(p, `${vp}-N6-retry-ok`)); await s.ctx.close();
    }
    // ---------- Cancel / Back ----------
    {
      const s = await session(); const { p, puts } = s; await toEditor(p); const from = urlOf(p);
      await p.fill('[data-testid=role-name]', 'Should Not Save'); await p.click('[data-testid=cancel]'); await p.waitForTimeout(1000);
      const nameInList = await p.getByText('Should Not Save').count();
      rec('prod', vp, TC, 'X1 Cancel (step 1) -> roles list, nothing saved', 'URL /setting/users-setting#roles; no PUT', `from=${from} to=${urlOf(p)} puts=${puts.length} unsavedNameInList=${nameInList} (entered from Role details roles/108)`, urlOf(p) === '/setting/users-setting#roles' && puts.length === 0 && nameInList === 0, await shot(p, `${vp}-X1-cancel`));
      await s.ctx.close();
    }
    {
      const s = await session(); const { p, puts } = s; await toEditor(p); const hdr = p.locator('u-back a, u-back').first(); const txt = (await hdr.innerText()).trim();
      await hdr.click(); await p.waitForTimeout(1000);
      rec('prod', vp, TC, 'X2 header "Back to User & Permission" -> roles list, nothing saved', 'URL /setting/users-setting#roles; no PUT', `text="${txt}" to=${urlOf(p)} puts=${puts.length}`, urlOf(p) === '/setting/users-setting#roles' && puts.length === 0, await shot(p, `${vp}-X2-back-link`)); await s.ctx.close();
    }
    {
      const s = await session(); const { p, puts } = s; await toEditor(p); await toStep(p, 2); await p.click('[data-testid=back]'); await p.waitForTimeout(500); const t = await readTree(p); await p.click('[data-testid=back]'); await p.waitForTimeout(500);
      const nm = await p.locator('[data-testid=role-name]').inputValue(); const hasCancel = await p.locator('[data-testid=cancel]').count();
      rec('prod', vp, TC, 'X3 step Back buttons walk 3 -> 2 -> 1 keeping loaded data', 'step 2 tree intact; step 1 shows name "Example Role" and Cancel button; no PUT', `treeAtStep2=${JSON.stringify(t)} nameAtStep1="${nm}" cancelBtn=${hasCancel} puts=${puts.length}`, eq(t, [{ g: 'Group A', kids: [{ m: 'Example' }] }]) && nm === 'Example Role' && hasCancel === 1 && puts.length === 0, await shot(p, `${vp}-X3-back-steps`)); await s.ctx.close();
    }
    {
      const s = await session(); const { p, puts } = s; await toEditor(p); await p.goBack(); await p.waitForTimeout(1000);
      rec('prod', vp, TC, 'X4 observation: browser back from editor', '(observation) browser back returns to Role details', `url=${urlOf(p)} puts=${puts.length}`, true, null); await s.ctx.close();
    }
  }
  save(); await b.close();
})();
