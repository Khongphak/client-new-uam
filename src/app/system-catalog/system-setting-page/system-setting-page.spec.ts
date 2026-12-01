import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { routes } from '../../app.routes';
import { MenuScreenRecord, SystemRecord, SystemToSystemListItem } from '../../shared/interfaces';
import { MenuScreenApi } from '../api/menu-screen-api';
import { UToastService } from '../../shared/ui/toast';
import { MasterDataApi } from '../api/master-data-api';
import { SystemApi } from '../api/system-api';
import { SystemSettingPage } from './system-setting-page';

const sys = (id: number, name: string, owner: string, type: string, status = 'Active') =>
  ({
    id,
    systemId: `SYS-00${id}`,
    systemName: name,
    ownerName: owner,
    type,
    status,
    updatedDate: '2026-10-28T09:00:00',
    icon: null,
  }) as SystemRecord;

const SYSTEMS = [
  sys(1, 'Claim System', 'Claims Dept.', 'Web'),
  sys(2, 'Policy Admin', 'Operations', 'Web'),
  sys(3, 'Field Sales App', 'Agency', 'Mobile'),
  sys(4, 'Legacy Billing', 'Finance', 'Web', 'Inactive'),
];
const MENUS = [
  {
    id: 10,
    systemId: 'SYS-001',
    url: '/claim',
    imageId: 2,
    description: null,
    systemName: 'Claim System',
    screenName: 'Claim Register',
    functional: '[view,add,edit,delete]',
    status: 'Active',
    updatedDate: '2026-10-28T09:00:00',
    image: null,
  },
  {
    id: 11,
    systemId: 'SYS-002',
    url: '/policy',
    imageId: 2,
    description: null,
    systemName: 'Policy Admin',
    screenName: 'Policy Search',
    functional: '[view]',
    status: 'Inactive',
    updatedDate: '2026-10-28T09:00:00',
    image: null,
  },
] as MenuScreenRecord[];
const S2S = [
  {
    id: 20,
    sourceSystemName: 'Claim System',
    targetSystemName: 'Policy Admin',
    status: 'Active',
    updatedDate: '2026-10-28T09:00:00',
    updatedBy: 'somchai.k',
  },
] as SystemToSystemListItem[];

async function render(fragment?: string, systemsResult = of(SYSTEMS), url = '') {
  const systemApi = {
    getAll: vi.fn(() => systemsResult),
    getAllSystemToSystem: vi.fn(() => of(S2S)),
    getById: vi.fn((id: string) => of(SYSTEMS.filter((x) => x.systemId === id))),
    add: vi.fn(() => of(undefined)),
    getSystemToSystemById: vi.fn(() =>
      of({
        sourceSystemUUId: 'SYS-001',
        targetSystemUUId: 'SYS-002',
        sourceSystemName: 'Claim System',
        targetSystemName: 'Policy Admin',
        accessTokenTime: 30,
        status: 'Active',
      }),
    ),
    addSystemToSystem: vi.fn(() => of(undefined)),
  };
  const masterApi = {
    getGeneralData: vi.fn(() => of([{ value: 'Web' }])),
    getIcons: vi.fn(() => of([{ id: 1, category: 'Systems', name: 'Shield', data: 'PHN2Zy8+' }])),
  };
  const menuApi = {
    getAll: vi.fn(() => of(MENUS)),
    getById: vi.fn((id: number) => of(MENUS.find((m) => m.id === id) ?? null)),
    add: vi.fn(() => of(undefined)),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: SystemApi, useValue: systemApi },
      { provide: MenuScreenApi, useValue: menuApi },
      { provide: MasterDataApi, useValue: masterApi },
    ],
  });
  // The real app starts the router; this also makes it follow Back (popstate) in the tests.
  TestBed.inject(Router).initialNavigation();
  if (url) await TestBed.inject(Router).navigateByUrl(url);
  else if (fragment) await TestBed.inject(Router).navigate([], { fragment });
  const fixture = TestBed.createComponent(SystemSettingPage);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement>(id: string) =>
    el.querySelector(`[data-testid="${id}"]`) as T | null;
  const click = async (id: string) => {
    q(id)!.click();
    await fixture.whenStable();
  };
  const type = async (value: string) => {
    const input = el.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const rows = () => Array.from(el.querySelectorAll('tbody tr'));
  const heads = () => Array.from(el.querySelectorAll('thead th')).map((h) => h.textContent!.trim());
  const router = TestBed.inject(Router);
  const back = async () => {
    TestBed.inject(Location).back();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await fixture.whenStable();
  };
  const drawer = () => document.body.querySelector('[data-testid="system-drawer"]');
  const menuDrawer = () => document.body.querySelector('[data-testid="menu-drawer"]');
  return {
    fixture,
    el,
    q,
    click,
    type,
    rows,
    heads,
    systemApi,
    menuApi,
    router,
    drawer,
    menuDrawer,
    back,
  };
}

describe('SystemSettingPage', () => {
  it('is routed at /setting/system-setting behind the role guard', () => {
    const shell = routes.find((r) => r.path === '')!;
    const route = shell.children!.find((r) => r.path === 'setting/system-setting')!;
    expect(route.canActivate).toHaveLength(1);
  });

  it('shows three tabs with counters taken from the loaded rows', async () => {
    const { q } = await render();
    expect(q('tab-system')!.textContent).toContain('System');
    expect(q('count-system')!.textContent!.trim()).toBe('4');
    expect(q('count-menu')!.textContent!.trim()).toBe('2');
    expect(q('count-system-to-system')!.textContent!.trim()).toBe('1');
  });

  it('shows the System columns and a "Showing 1 to X of Y entries" footer', async () => {
    const { el, heads, rows } = await render();
    expect(heads()).toEqual(['System name', 'Owner', 'Type', 'Status', 'Updated', 'Actions']);
    expect(rows()).toHaveLength(4);
    expect(el.textContent).toContain('Showing 1 to 4 of 4 entries');
    expect(rows()[0].textContent).toContain('SYS-001');
    expect(rows()[0].textContent).toContain('28 Oct 2026');
  });

  it('switches to Menu (with functions) and System to System via the URL fragment', async () => {
    const { q, click, heads, rows } = await render();
    await click('tab-menu');
    expect(heads()).toEqual(['Menu name', 'System', 'Functions', 'Status', 'Updated', 'Actions']);
    expect(rows()[0].textContent).toContain('view, add, edit +1');
    expect(q('tab-menu')!.getAttribute('aria-selected')).toBe('true');

    await click('tab-system-to-system');
    expect(heads()).toEqual(['Source system', 'Target system', 'Status', 'Updated', 'Actions']);
    expect(rows()[0].textContent).toContain('Policy Admin');
  });

  it('opens the tab named by the fragment (deep link)', async () => {
    const { q } = await render('menu');
    expect(q('tab-menu')!.getAttribute('aria-selected')).toBe('true');
  });

  it('searches by name without calling the backend again', async () => {
    const { el, type, rows, systemApi } = await render();
    await type('claim');
    expect(rows()).toHaveLength(1);
    expect(el.textContent).toContain('Showing 1 to 1 of 1 entries');
    expect(systemApi.getAll).toHaveBeenCalledTimes(1);
  });

  it('narrows by two filters, then Reset clears search and filters', async () => {
    const { el, q, click, type, rows } = await render();
    await click('filters-btn');
    const set = async (id: string, value: string) => {
      const s = el.querySelector(`#f-${id}`) as HTMLSelectElement;
      s.value = value;
      s.dispatchEvent(new Event('change'));
    };
    await set('type', 'Web');
    await set('status', 'Active');
    await type('');
    expect(rows().map((r) => r.querySelector('button.link')!.textContent!.trim())).toEqual([
      'Claim System',
      'Policy Admin',
    ]);
    expect(q('filters-btn')!.textContent).toContain('2');

    await click('reset-btn');
    expect(rows()).toHaveLength(4);
  });

  it('lists the distinct owners as filter options', async () => {
    const { el, click } = await render();
    await click('filters-btn');
    const owners = Array.from((el.querySelector('#f-owner') as HTMLSelectElement).options).map(
      (o) => o.text,
    );
    expect(owners).toEqual(['All', 'Agency', 'Claims Dept.', 'Finance', 'Operations']);
  });

  it('explains an empty result and keeps the counters', async () => {
    const { q, type, click } = await render();
    await type('zzz');
    expect(q('empty-result')!.textContent).toContain('No result matches');
    expect(q('count-system')!.textContent!.trim()).toBe('4');
    expect(q('empty-result')!.textContent).toContain('No Data Available');
    await click('empty-reset');
    expect(q('empty-result')).toBeNull();
  });

  it('offers a retry when the list cannot be loaded', async () => {
    const { q, click, systemApi } = await render(
      undefined,
      throwError(() => new Error('boom')),
    );
    expect(q('retry-btn')).not.toBeNull();
    systemApi.getAll.mockReturnValue(of(SYSTEMS) as never);
    await click('retry-btn');
    expect(q('retry-btn')).toBeNull();
    expect(q('count-system')!.textContent!.trim()).toBe('4');
  });

  it('marks the row opened with View, as the drawer stories will build on', async () => {
    const { q, rows, fixture } = await render();
    q('view-btn')!.click();
    await fixture.whenStable();
    expect(rows()[0].classList.contains('sel')).toBe(true);
  });

  describe('System drawer (URL)', () => {
    afterEach(() => TestBed.resetTestingModule());

    it('opens from a deep link and highlights the row', async () => {
      const { drawer, rows, systemApi } = await render(
        undefined,
        of(SYSTEMS),
        '/?drawer=system&mode=view&id=SYS-002#system-setup',
      );
      expect(drawer()).not.toBeNull();
      expect(systemApi.getById).toHaveBeenCalledWith('SYS-002');
      expect(rows()[1].classList.contains('sel')).toBe(true);
    });

    it('ignores an unknown or incomplete drawer link', async () => {
      const { drawer } = await render(undefined, of(SYSTEMS), '/?drawer=system&mode=edit');
      expect(drawer()).toBeNull();
    });

    it('View puts the drawer in the URL and keeps the tab fragment', async () => {
      const { q, fixture, router, drawer } = await render('system-setup');
      q('view-btn')!.click();
      await fixture.whenStable();
      expect(router.url).toContain('drawer=system');
      expect(router.url).toContain('mode=view');
      expect(router.url).toContain('id=SYS-001');
      expect(router.url).toContain('#system-setup');
      expect(drawer()).not.toBeNull();
    });

    it('browser Back closes the drawer', async () => {
      const { q, fixture, router, drawer, back } = await render();
      q('view-btn')!.click();
      await fixture.whenStable();
      await back();
      expect(router.url).not.toContain('drawer');
      expect(drawer()).toBeNull();
    });

    it('Close goes back to the table, and View → Edit replaces the entry', async () => {
      const { q, fixture, router, drawer, back } = await render();
      q('view-btn')!.click();
      await fixture.whenStable();
      (document.body.querySelector('[data-testid="drawer-edit"]') as HTMLElement).click();
      await fixture.whenStable();
      expect(router.url).toContain('mode=edit');
      (document.body.querySelector('[data-testid="drawer-cancel"]') as HTMLElement).click();
      await new Promise((resolve) => setTimeout(resolve, 20));
      await fixture.whenStable();
      expect(drawer()).toBeNull();
      expect(router.url).not.toContain('drawer');
    });

    it('Add system opens the add drawer; every tab has an Add drawer', async () => {
      const { q, click, router, drawer, back, fixture } = await render();
      await click('add-btn');
      expect(router.url).toContain('mode=add');
      expect(drawer()).not.toBeNull();
      await back();
      await TestBed.inject(Router).navigateByUrl('/#menu');
      await fixture.whenStable();
      expect((q('add-btn') as HTMLButtonElement).disabled).toBe(false);
      await TestBed.inject(Router).navigateByUrl('/#system-to-system');
      await fixture.whenStable();
      expect((q('add-btn') as HTMLButtonElement).disabled).toBe(false);
    });

    it('after creating: closes, toasts the token times, reloads the table and focuses the new row', async () => {
      const { click, systemApi, router, drawer, fixture } = await render();
      const toast = vi.spyOn(TestBed.inject(UToastService), 'success');
      await click('add-btn');
      const fill = (sel: string, v: string) => {
        const el = document.body.querySelector(sel) as HTMLInputElement;
        el.value = v;
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input'));
      };
      fill('#f-n', 'Legacy Billing');
      fill('#f-t', 'Web');
      fill('#f-o', 'Finance');
      fill('#f-u', 'https://x.test');
      fill('#f-k', '30');
      fill('#f-r', '480');
      (document.body.querySelector('.ic-opt') as HTMLElement).click();
      await fixture.whenStable();
      (document.body.querySelector('[data-testid="drawer-save"]') as HTMLElement).click();
      await new Promise((resolve) => setTimeout(resolve, 20));
      await fixture.whenStable();
      expect(systemApi.add).toHaveBeenCalled();
      expect(toast).toHaveBeenCalledWith(
        'System created',
        'Access token: 30 min · Refresh token: 480 min. You can change these later in Edit.',
      );
      expect(systemApi.getAll).toHaveBeenCalledTimes(2);
      expect(drawer()).toBeNull();
      expect(router.url).not.toContain('drawer');
      expect(document.activeElement?.textContent?.trim()).toBe('Legacy Billing');
    });
  });

  describe('System to System drawer (UAM-SYS-04)', () => {
    afterEach(() => TestBed.resetTestingModule());
    const bodyQ = (sel: string) => document.body.querySelector(sel) as HTMLElement | null;

    it('View on the S2S tab opens the drawer with the row id in the URL', async () => {
      const { q, fixture, router, systemApi } = await render('system-to-system');
      q('view-btn')!.click();
      await fixture.whenStable();
      expect(router.url).toContain('drawer=s2s');
      expect(router.url).toContain('id=20');
      expect(router.url).toContain('#system-to-system');
      expect(systemApi.getSystemToSystemById).toHaveBeenCalledWith(20);
      const text = bodyQ('[data-testid="s2s-drawer"]')!.textContent!;
      expect(text).toContain('30 min');
      expect(text).toContain('28 Oct 2026 by somchai.k');
      expect(bodyQ('[data-testid="system-drawer"]')).toBeNull();
    });

    it('opens from a deep link, and a non-numeric id is just the table', async () => {
      const ok = await render(
        undefined,
        of(SYSTEMS),
        '/?drawer=s2s&mode=view&id=20#system-to-system',
      );
      expect(bodyQ('[data-testid="s2s-drawer"]')).not.toBeNull();
      TestBed.resetTestingModule();
      document.body.querySelectorAll('.p-drawer').forEach((e) => e.remove());
      await render(undefined, of(SYSTEMS), '/?drawer=s2s&mode=view&id=abc#system-to-system');
      expect(bodyQ('[data-testid="s2s-drawer"]')).toBeNull();
      void ok;
    });

    it('Add connection is enabled and saves; then toasts and reloads the list', async () => {
      const { click, systemApi, router, fixture } = await render('system-to-system');
      const toast = vi.spyOn(TestBed.inject(UToastService), 'success');
      await click('add-btn');
      expect(router.url).toContain('drawer=s2s');
      expect(router.url).toContain('mode=add');
      const fill = (sel: string, v: string) => {
        const el = document.body.querySelector(sel) as HTMLInputElement;
        el.value = v;
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input'));
      };
      fill('#x-s', 'SYS-001');
      fill('#x-t', 'SYS-002');
      fill('#x-k', '30');
      await fixture.whenStable();
      bodyQ('[data-testid="drawer-save"]')!.click();
      await new Promise((resolve) => setTimeout(resolve, 20));
      await fixture.whenStable();
      expect(systemApi.addSystemToSystem).toHaveBeenCalledWith({
        sourceSystemUUId: 'SYS-001',
        targetSystemUUId: 'SYS-002',
        accessTokenTime: 30,
        status: 'Active',
      });
      expect(toast).toHaveBeenCalledWith(
        'Connection created',
        'Claim System → Policy Admin · Token time: 30 min',
      );
      expect(systemApi.getAllSystemToSystem).toHaveBeenCalledTimes(2);
      expect(router.url).not.toContain('drawer');
    });
  });

  describe('Menu drawer (URL)', () => {
    afterEach(() => TestBed.resetTestingModule());

    it('opens a menu deep link with the menu id and shows only the menu drawer', async () => {
      const { drawer, menuDrawer, menuApi, rows } = await render(
        undefined,
        of(SYSTEMS),
        '/?drawer=menu&mode=view&id=11#menu',
      );
      expect(menuApi.getById).toHaveBeenCalledWith(11);
      expect(menuDrawer()).not.toBeNull();
      expect(drawer()).toBeNull();
      expect(rows()[1].classList.contains('sel')).toBe(true);
    });

    it('ignores a menu link whose id is not a number', async () => {
      const { menuDrawer } = await render(
        undefined,
        of(SYSTEMS),
        '/?drawer=menu&mode=view&id=abc#menu',
      );
      expect(menuDrawer()).toBeNull();
    });

    it('View / Edit / Add on the Menu tab put the drawer in the URL', async () => {
      const { q, click, router, menuDrawer, back, fixture } = await render('menu');
      q('view-btn')!.click();
      await fixture.whenStable();
      expect(router.url).toContain('drawer=menu');
      expect(router.url).toContain('id=10');
      expect(router.url).toContain('#menu');
      expect(menuDrawer()).not.toBeNull();
      await back();
      await click('add-btn');
      expect(router.url).toContain('drawer=menu');
      expect(router.url).toContain('mode=add');
      expect(menuDrawer()).not.toBeNull();
    });

    it('after saving: closes, toasts and reloads the Menu table', async () => {
      const { q, menuDrawer, menuApi, router, fixture } = await render('menu');
      menuApi.getAll.mockClear();
      await router.navigateByUrl('/?drawer=menu&mode=edit&id=10#menu');
      await fixture.whenStable();
      const update = vi.fn(() => of(undefined));
      (menuApi as unknown as { update: unknown }).update = update;
      (document.body.querySelector('[data-testid="drawer-save"]') as HTMLElement).click();
      await fixture.whenStable();
      expect(update).toHaveBeenCalled();
      expect(menuApi.getAll).toHaveBeenCalledTimes(1);
      expect(menuDrawer()).toBeNull();
      expect(router.url).not.toContain('drawer');
      expect(q('count-menu')).not.toBeNull();
    });
  });
});
