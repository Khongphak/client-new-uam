import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { IconItem, MenuScreenBySystemItem } from '../../shared/interfaces';
import { MasterDataApi } from '../../system-catalog/api/master-data-api';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { addGroup, menuKey, MenuStructure, place, ROOT } from './menu-structure';
import { PermissionsStep } from './permissions-step';
import { RoleEditorStore } from './role-editor-store';

const menu = (id: number, functional: string) =>
  ({ id, screenName: `Menu ${id}`, functional, imageId: 0 }) as MenuScreenBySystemItem;
const icon = (id: number) =>
  ({ id, category: 'Menu', name: `Icon ${id}`, data: 'PHN2Zy8+' }) as IconItem;

/** root: [m1], Claims (g1): [m2, m3] */
function structure(s: MenuStructure): MenuStructure {
  s = place(s, menuKey(1), ROOT, 0);
  const g = addGroup(s, ROOT, { name: 'Claims', imageGroupId: 7 });
  s = place(g.structure, menuKey(2), 'g1', 0);
  return place(s, menuKey(3), 'g1', 1);
}

async function render(build: (s: MenuStructure) => MenuStructure = structure) {
  TestBed.configureTestingModule({
    providers: [
      RoleEditorStore,
      {
        provide: MenuScreenApi,
        useValue: {
          getBySystemId: () =>
            of([
              menu(1, '[view,add,edit]'),
              menu(2, '[view,export]'),
              menu(3, '[view,approve]'),
              menu(4, '[view]'),
            ]),
        },
      },
      { provide: MasterDataApi, useValue: { getIcons: () => of([icon(7)]) } },
    ],
  });
  const store = TestBed.inject(RoleEditorStore);
  store.patchInfo({ systemId: 's1' });
  store.editStructure(build);
  const fixture = TestBed.createComponent(PermissionsStep);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const q = (id: string) => el.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
  /** p-checkbox state: checked / partial / off. */
  const box = (id: string) => {
    const host = q(id)!;
    const input = host.querySelector('input') as HTMLInputElement;
    if (host.querySelector('[data-p-icon="minus"]')) return 'some';
    return input.checked ? 'all' : 'none';
  };
  const tick = async (id: string) => {
    (q(id)!.querySelector('input') as HTMLInputElement).click();
    await fixture.whenStable();
  };
  const click = async (id: string) => {
    q(id)!.click();
    await fixture.whenStable();
  };
  return { el, q, box, tick, click, store };
}

describe('PermissionsStep (UAM-ROL-03 / TC-ROL-005)', () => {
  it('has one column per function the role menus have, and "–" where a menu lacks one', async () => {
    const { el, q } = await render();
    const heads = Array.from(el.querySelectorAll('.mx thead th')).map((t) => t.textContent?.trim());
    expect(heads).toEqual(['Menu', 'view', 'add', 'edit', 'export', 'approve']);
    expect(q('perm-hint')!.textContent).toContain('5 functions');
    expect(q('perm-cell-1-add')).toBeTruthy();
    expect(q('perm-cell-2-add')).toBeNull();
    const row2 = Array.from(el.querySelectorAll('.mx tbody tr')).find((r) =>
      r.textContent?.includes('Menu 2'),
    )!;
    expect(row2.querySelectorAll('.na')).toHaveLength(3);
  });

  it('shows menus in tree order under their group, one table', async () => {
    const { el } = await render();
    expect(el.querySelectorAll('table')).toHaveLength(1);
    const groups = Array.from(el.querySelectorAll('.mx tr.gh')).map((r) =>
      r.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(groups[0]).toContain('Top level (no group)');
    expect(groups[0]).toContain('0 of 3 given');
    expect(groups[1]).toContain('Claims');
    expect(groups[1]).toContain('0 of 4 given');
  });

  it('ticking a column header gives that function to every menu that has it', async () => {
    const { tick, box, store } = await render();
    await tick('perm-col-view');
    expect(store.permissions()).toEqual({ 1: ['view'], 2: ['view'], 3: ['view'] });
    expect(box('perm-col-view')).toBe('all');
    expect(box('perm-cell-2-view')).toBe('all');
    await tick('perm-col-view');
    expect(box('perm-col-view')).toBe('none');
  });

  it('ticking a group "Select all" gives every function to every menu in the group only', async () => {
    const { tick, box, store } = await render();
    await tick('perm-group-g1');
    expect(store.permissions()).toEqual({ 2: ['view', 'export'], 3: ['view', 'approve'] });
    expect(box('perm-group-g1')).toBe('all');
    expect(box('perm-group-root')).toBe('none');
    expect(box('perm-col-export')).toBe('all');
    expect(box('perm-col-view')).toBe('some');
  });

  it('taking one cell off turns the related "select all" to partial', async () => {
    const { tick, box } = await render();
    await tick('perm-group-g1');
    await tick('perm-cell-2-export');
    expect(box('perm-group-g1')).toBe('some');
    expect(box('perm-col-export')).toBe('none');
    await tick('perm-group-g1'); // partial → select all
    expect(box('perm-group-g1')).toBe('all');
  });

  it('phone: a toggle button per function of each menu, sharing the same state', async () => {
    const { q, click, box, store } = await render();
    const chip = q('perm-chip-1-add')!;
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    await click('perm-chip-1-add');
    expect(store.permissions()).toEqual({ 1: ['add'] });
    expect(q('perm-chip-1-add')!.getAttribute('aria-pressed')).toBe('true');
    expect(box('perm-cell-1-add')).toBe('all');
    expect(q('perm-chip-2-add')).toBeNull();
    expect(q('perm-mgroup-g1')).toBeTruthy();
  });

  it('says how to add menus when the role has none', async () => {
    const { q } = await render((s) => s);
    expect(q('perm-empty')).toBeTruthy();
    expect(q('perm-table')).toBeNull();
  });
});
