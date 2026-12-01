const { chromium } = require('playwright');
exports.login = async (b, base, user='admin.user', size={width:1440,height:900}) => {
  const ctx = await b.newContext({viewport:size}); const p = await ctx.newPage();
  await p.goto(base+'/login'); await p.fill('[data-testid=login-username]',user); await p.fill('[data-testid=login-password]','x');
  await p.click('[data-testid=login-submit]'); await p.waitForTimeout(1200); return p;
};
exports.btns = (p, sel='body') => p.evaluate((sel)=>[...document.querySelector(sel).querySelectorAll('button,a,input,select,textarea,[role=tab],[role=switch],[role=combobox]')].map(e=>`${e.tagName}|${e.getAttribute('data-testid')||''}|${e.getAttribute('aria-label')||''}|${e.getAttribute('formcontrolname')||e.name||''}|${(e.innerText||e.value||'').trim().slice(0,30)}|dis=${e.disabled}`).join('\n'), sel);
const { createDemoApi } = require('./demoapi.cjs');
// prod build + Playwright route backed by the demo in-memory API; records every request.
exports.prodMock = async (ctx, { flagFn, override } = {}) => {
  const api = createDemoApi(); const log = [];
  await ctx.route(/\/v[12]\//, async (r) => {
    const rq = r.request(); const u = new URL(rq.url());
    let body = null; try { body = rq.postDataJSON(); } catch {}
    const entry = { method: rq.method(), path: u.pathname + u.search, body, t: Date.now() }; log.push(entry);
    if (override) { const o = override(entry); if (o) return o === 'abort' ? r.abort('failed') : r.fulfill(o); }
    if (/get-generalData\?type=systemType/.test(entry.path)) return r.fulfill({ json: { status:'IP-S-0001', statusCode:'20000', message:'Success', data:[{id:11,type:'SystemType',value:'Web Application',remark:null,createdDate:'2025-01-01T00:00:00',createdBy:'System',updatedDate:'2025-01-01T00:00:00',updatedBy:'System'},{id:12,type:'SystemType',value:'Mobile Application',remark:null,createdDate:'2025-01-01T00:00:00',createdBy:'System',updatedDate:'2025-01-01T00:00:00',updatedBy:'System'}] } });
    if (/Master\/get-icons/.test(entry.path)) { const svg=(i)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="${5+i}" fill="currentColor"/></svg>`).toString('base64'); return r.fulfill({ json: { status:'IP-S-0001', statusCode:'20000', message:'Success', data:[...[1,2,3].map(i=>({id:i,category:'Systems',name:'sys-icon-'+i,data:svg(i),createdDate:'2025-01-01T00:00:00',createdBy:'System'})),...[4,5,6].map(i=>({id:i,category:'Menu',name:'menu-icon-'+i,data:svg(i),createdDate:'2025-01-01T00:00:00',createdBy:'System'}))] } }); }
    api.setFlag(flagFn ? flagFn() : '');
    const res = api.handle(rq.method(), u.pathname + u.search, body);
    if (!res) return r.fulfill({ json: { status: 'IP-E-0001', statusCode: '40400', message: 'unknown', data: null } });
    if (res.file) return r.fulfill({ body: res.file.text, contentType: res.file.type });
    return r.fulfill({ status: res.status, json: res.body });
  });
  log.api = api; return log;
};
