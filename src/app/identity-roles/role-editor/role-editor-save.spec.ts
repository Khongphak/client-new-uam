import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';

import { expectContractRequest, flushFixture } from '../../../testing/contract/http-contract';
import { padded } from '../../../testing/fixtures/deviations';
import { MenuScreenBySystemItem, SystemRecord } from '../../shared/interfaces';
import { UToastService } from '../../shared/ui/toast';
import { MasterDataApi } from '../../system-catalog/api/master-data-api';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { SystemApi } from '../../system-catalog/api/system-api';
import { RoleApi } from '../api/role-api';
import {
  addGroup,
  deleteGroup,
  menuKey,
  MenuStructure,
  moveBy,
  place,
  removeMenu,
  ROOT,
} from './menu-structure';
import { grantsOf, setGrants, toggleAll } from './permission-matrix';
import { RoleEditorPage } from './role-editor-page';
import { RoleEditorStore } from './role-editor-store';

const SYS = '00000000-0000-4000-8000-000000000001';
const menu = (id: number, functional: string, imageId: number) =>
  ({ id, systemId: SYS, screenName: `Menu ${id}`, functional, imageId }) as MenuScreenBySystemItem;
/** What `get-menuScreens-bySystemId` offers for SYS. Menu 5 exists only to be added and taken out again. */
const offered = [menu(122, '[view,add]', 161), menu(1, '[add,view,edit]', 2), menu(5, '[view]', 9)];
const options = offered.map((m) => ({
  menuId: m.id,
  screenName: m.screenName,
  functional: m.functional.slice(1, -1).split(','),
  imageId: m.imageId,
}));

interface Setup {
  readonly roleApi?: Partial<RoleApi>;
  readonly http?: boolean;
}

async function render({ roleApi, http }: Setup = {}) {
  const getBySystemId = vi.fn(() => of(offered));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: SystemApi,
        useValue: { getAll: () => of([{ systemId: SYS, systemName: 'Claim' } as SystemRecord]) },
      },
      { provide: MenuScreenApi, useValue: { getBySystemId } },
      { provide: MasterDataApi, useValue: { getIcons: () => of([]) } },
      ...(roleApi ? [{ provide: RoleApi, useValue: roleApi }] : []),
      ...(http ? [provideHttpClient(), provideHttpClientTesting()] : []),
    ],
  });
  const ctrl = http ? TestBed.inject(HttpTestingController) : null;
  const router = TestBed.inject(Router);
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const success = vi.spyOn(TestBed.inject(UToastService), 'success');
  const error = vi.spyOn(TestBed.inject(UToastService), 'error');
  const fixture = TestBed.createComponent(RoleEditorPage);
  const store = fixture.debugElement.injector.get(RoleEditorStore);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement>(id: string) =>
    el.querySelector(`[data-testid="${id}"]`) as T | null;
  const settle = () => fixture.whenStable();
  /** Fill Role info like the user would, apply the edits, then stand on step 3. */
  const fill = async (
    build: (s: MenuStructure) => MenuStructure = (s) => s,
    grant: (p: Record<number, readonly string[]>) => Record<number, readonly string[]> = (p) => p,
  ) => {
    store.patchInfo({ systemId: SYS, roleName: padded('Example Role'), description: 'Example' });
    store.editStructure(build);
    store.editPermissions(grant);
    store.goTo(2);
    await settle();
  };
  const save = async () => {
    q('save')!.click();
    await settle();
  };
  return { ctrl, el, q, store, fill, save, settle, navigate, success, error, getBySystemId };
}

/** The structure of the `add-role.request` fixture: root [122], "Group A" (icon 69): [1]. */
function fixtureTree(s: MenuStructure): MenuStructure {
  s = place(s, menuKey(122), ROOT, 0);
  s = addGroup(s, ROOT, { name: 'Group A', imageGroupId: 69 }).structure;
  return place(s, menuKey(1), 'g1', 0);
}
const fixtureGrants = () => ({ 122: ['view'], 1: ['add', 'view'] });

describe('RoleEditorPage Save role (UAM-ROL-04)', () => {
  it('shows Save role only on the Permissions step', async () => {
    const { q, store, fill, settle } = await render({ roleApi: { add: vi.fn() } });
    expect(q('save')).toBeNull();
    await fill();
    expect(q('save')!.textContent).toContain('Save role');
    expect(q('next')).toBeNull();
    store.back();
    await settle();
    expect(q('save')).toBeNull();
  });

  it('is disabled while saving, then goes back to the Roles list with a toast', async () => {
    const answer = new Subject<void>();
    const add = vi.fn(() => answer);
    const { q, fill, save, settle, navigate, success, getBySystemId } = await render({
      roleApi: { add },
    });
    await fill(fixtureTree, fixtureGrants);
    await save();
    expect(getBySystemId).toHaveBeenLastCalledWith(SYS);
    expect(add).toHaveBeenCalledTimes(1);
    expect(q<HTMLButtonElement>('save')!.disabled).toBe(true);
    expect(q<HTMLButtonElement>('back')!.disabled).toBe(true);
    q('save')!.click(); // a second click while saving sends nothing
    expect(add).toHaveBeenCalledTimes(1);
    answer.next();
    answer.complete();
    await settle();
    expect(success).toHaveBeenCalledWith('Role created');
    expect(navigate).toHaveBeenCalledWith(['/setting/users-setting'], { fragment: 'roles' });
  });

  it('on failure stays on the page with the button enabled again (the central error dialog explains)', async () => {
    const add = vi.fn(() => throwError(() => new Error('boom')));
    const { q, fill, save, navigate, success, error } = await render({ roleApi: { add } });
    await fill(fixtureTree, fixtureGrants);
    await save();
    expect(q<HTMLButtonElement>('save')!.disabled).toBe(false);
    expect(q('step-permissions')).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });
});

/** TC-ROL-006: whatever path the user takes in the editor, the add-role body equals the golden fixture. */
describe('Role editor add-role payload contract (UAM-ROL-04 / TC-ROL-006)', () => {
  let ctrl: HttpTestingController;
  afterEach(() => ctrl.verify());

  async function expectFixture(
    build: (s: MenuStructure) => MenuStructure,
    grant: (p: Record<number, readonly string[]>) => Record<number, readonly string[]>,
  ) {
    const page = await render({ http: true });
    ctrl = page.ctrl!;
    await page.fill(build, grant);
    await page.save();
    flushFixture(
      expectContractRequest(ctrl, {
        method: 'POST',
        url: 'v1/Roles/add-role',
        fixture: 'add-role.request',
      }),
      'envelope-success',
    );
    await page.settle();
    expect(page.navigate).toHaveBeenCalled();
  }

  it('add: menus and a group built in order', async () => {
    await expectFixture(fixtureTree, fixtureGrants);
  });

  it('move: menus moved between top level and a group, and reordered', async () => {
    await expectFixture((s) => {
      s = addGroup(s, ROOT, { name: 'Group A', imageGroupId: 69 }).structure; // [g1]
      s = place(s, menuKey(1), ROOT, 0); // [1, g1]
      s = place(s, menuKey(122), 'g1', 0); // [1, g1[122]]
      s = place(s, menuKey(122), ROOT, 0); // [122, 1, g1]
      s = place(s, menuKey(1), 'g1', 0); // [122, g1[1]]
      s = moveBy(s, 'g1', -1); // [g1[1], 122]
      return moveBy(s, menuKey(122), -1); // [122, g1[1]]
    }, fixtureGrants);
  });

  it('delete: a removed menu and a deleted group (with its menus) are not sent', async () => {
    await expectFixture(
      (s) => {
        s = fixtureTree(s);
        s = place(s, menuKey(5), ROOT, 1); // [122, 5, g1[1]]
        s = removeMenu(s, menuKey(5));
        s = addGroup(s, ROOT, { name: 'Temp', imageGroupId: 70 }).structure; // g2
        s = place(s, menuKey(5), 'g2', 0);
        return deleteGroup(s, 'g2');
      },
      (p) => ({ ...fixtureGrants(), ...p, 5: ['view'] }), // grants kept for menu 5 must not leak out
    );
  });

  it('permissions: granted in any order, select-all then unticked, functions the menu lacks dropped', async () => {
    await expectFixture(fixtureTree, () => {
      const all = grantsOf(options.filter((m) => m.menuId !== 5));
      let p = toggleAll({}, all); // 122: view, add · 1: add, view, edit
      p = setGrants(
        p,
        [
          [122, 'add'],
          [1, 'edit'],
        ],
        false,
      );
      return { ...p, 1: ['view', 'add', 'delete'] }; // order and a stray function come from nowhere else
    });
  });
});
