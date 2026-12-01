import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { Observable, of, Subject, throwError } from 'rxjs';

import { expectContractRequest, flushFixture } from '../../../testing/contract/http-contract';
import { fixtures } from '../../../testing/fixtures';
import {
  MenuScreenBySystemItem,
  RoleMenuItem,
  RoleRecord,
  SystemRecord,
} from '../../shared/interfaces';
import { UToastService } from '../../shared/ui/toast';
import { MasterDataApi } from '../../system-catalog/api/master-data-api';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { SystemApi } from '../../system-catalog/api/system-api';
import { RoleApi } from '../api/role-api';
import { menuKey, ROOT } from './menu-structure';
import { RoleEditorPage } from './role-editor-page';
import { RoleEditorStore } from './role-editor-store';

const SYS = '00000000-0000-4000-8000-000000000001';
const role = fixtures['get-all-roles.response'].data[0] as unknown as RoleRecord; // id 108, Active
/** Role 108 as `get-roleMenu-byRoleId` returns it: one top-level menu (122) granted `view`. */
const roleMenus: RoleMenuItem[] = [
  {
    id: 69,
    roleId: 108,
    roleMenuId: 1,
    menuId: 122,
    parentId: 0,
    groupName: null,
    screenName: 'Menu 122',
    sortOrder: 1,
    permission: '[view]',
    functional: '[view,add]',
    imageGroupId: 161,
    groupMenus: [],
  },
];
const offered = [
  {
    id: 122,
    systemId: SYS,
    screenName: 'Menu 122',
    functional: '[view,add]',
    imageId: 161,
  } as MenuScreenBySystemItem,
];

interface Setup {
  readonly id?: string;
  readonly roleApi?: Partial<RoleApi>;
  readonly http?: boolean;
  /** The load stays open: render once without waiting for the page to settle. */
  readonly pending?: boolean;
}

async function render({ id = '108', roleApi, http, pending }: Setup = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id })) } },
      {
        provide: SystemApi,
        useValue: {
          getAll: () => of([{ systemId: SYS, systemName: 'Example System A' } as SystemRecord]),
        },
      },
      { provide: MenuScreenApi, useValue: { getBySystemId: () => of(offered) } },
      { provide: MasterDataApi, useValue: { getIcons: () => of([]) } },
      ...(roleApi ? [{ provide: RoleApi, useValue: roleApi }] : []),
      ...(http ? [provideHttpClient(), provideHttpClientTesting()] : []),
    ],
  });
  const ctrl = http ? TestBed.inject(HttpTestingController) : null;
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const success = vi.spyOn(TestBed.inject(UToastService), 'success');
  const fixture = TestBed.createComponent(RoleEditorPage);
  const store = fixture.debugElement.injector.get(RoleEditorStore);
  const settle = () => fixture.whenStable();
  if (pending) fixture.detectChanges();
  else await settle();
  const el = fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement>(tid: string) =>
    el.querySelector(`[data-testid="${tid}"]`) as T | null;
  const toggleActive = async () => {
    q('role-active')!.querySelector('input')!.click();
    await settle();
  };
  const saveFromLastStep = async () => {
    store.goTo(2);
    await settle();
    q('save')!.click();
    await settle();
  };
  return { ctrl, el, q, store, settle, navigate, success, toggleActive, saveFromLastStep };
}

const api = (over: Partial<RoleApi> = {}): Partial<RoleApi> => ({
  getById: vi.fn(() => of([role])),
  getRoleMenus: vi.fn(() => of(roleMenus)),
  ...over,
});

describe('RoleEditorPage edit mode (UAM-ROL-05 / TC-ROL-008)', () => {
  it('loads the role and its menus/grants into all 3 steps', async () => {
    const roleApi = api();
    const { q, el, store } = await render({ roleApi });
    expect(roleApi.getById).toHaveBeenCalledWith(108);
    expect(roleApi.getRoleMenus).toHaveBeenCalledWith(108);
    expect(el.querySelector('h1')!.textContent).toContain('Example Role');
    expect(q<HTMLInputElement>('role-name')!.value).toBe('Example Role');
    expect(q<HTMLTextAreaElement>('role-description')!.value).toBe('Example');
    expect(q<HTMLSelectElement>('role-system')!.value).toBe(SYS);
    expect(store.structure().items[ROOT]).toEqual([menuKey(122)]);
    expect(store.permissions()).toEqual({ 122: ['view'] });
  });

  it('locks the system and shows the Active switch set from the role status', async () => {
    const { q } = await render({ roleApi: api() });
    expect(q<HTMLSelectElement>('role-system')!.disabled).toBe(true);
    expect(q('role-active')!.querySelector<HTMLInputElement>('input')!.checked).toBe(true);
  });

  it('shows the loading state until both answers arrive', async () => {
    const menus = new Subject<RoleMenuItem[]>();
    const { q, settle } = await render({
      roleApi: api({ getRoleMenus: () => menus }),
      pending: true,
    });
    expect(q('role-loading')).toBeTruthy();
    expect(q('step-info')).toBeNull();
    menus.next(roleMenus);
    menus.complete();
    await settle();
    expect(q('role-loading')).toBeNull();
    expect(q('step-info')).toBeTruthy();
  });

  it('a role the server does not have → not found state, no editor', async () => {
    const { q } = await render({ roleApi: api({ getById: () => of([]) }) });
    expect(q('role-not-found')).toBeTruthy();
    expect(q('step-info')).toBeNull();
    expect(q('save')).toBeNull();
  });

  it('an id that is not a number → not found without calling the server', async () => {
    const roleApi = api();
    const { q } = await render({ id: 'abc', roleApi });
    expect(q('role-not-found')).toBeTruthy();
    expect(roleApi.getById).not.toHaveBeenCalled();
  });

  it('a failed load → error state; Try again loads again', async () => {
    let fail = true;
    const roleApi = api({
      getById: vi.fn((): Observable<RoleRecord[]> =>
        fail ? throwError(() => new Error('down')) : of([role]),
      ),
    });
    const { q, settle } = await render({ roleApi });
    expect(q('load-error')).toBeTruthy();
    fail = false;
    q('retry-btn')!.click();
    await settle();
    expect(q('load-error')).toBeNull();
    expect(q('step-info')).toBeTruthy();
  });

  it('Save role sends update-role (not add-role), then "Role saved" and back to the Roles list', async () => {
    const update = vi.fn(() => of(undefined));
    const add = vi.fn();
    const { saveFromLastStep, navigate, success } = await render({ roleApi: api({ update, add }) });
    await saveFromLastStep();
    expect(add).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
    expect(success).toHaveBeenCalledWith('Role saved');
    expect(navigate).toHaveBeenCalledWith(['/setting/users-setting'], { fragment: 'roles' });
  });

  it('a failed save stays on the page with Save enabled again', async () => {
    const update = vi.fn(() => throwError(() => new Error('boom')));
    const { q, saveFromLastStep, navigate, success } = await render({ roleApi: api({ update }) });
    await saveFromLastStep();
    expect(q<HTMLButtonElement>('save')!.disabled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });
});

describe('RoleEditorPage add mode keeps the Active switch hidden (UAM-ROL-04)', () => {
  it('no switch, system can be picked', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SystemApi, useValue: { getAll: () => of([]) } }],
    });
    const fixture = TestBed.createComponent(RoleEditorPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="role-active"]')).toBeNull();
    expect(el.querySelector<HTMLSelectElement>('[data-testid="role-system"]')!.disabled).toBe(
      false,
    );
  });
});

/** TC-ROL-008 step 2: the update-role body equals the golden fixture (id + the add-role fields, switch → status). */
describe('Role editor update-role payload contract (UAM-ROL-05)', () => {
  it('load role 108, turn Active off, save → update-role.request fixture', async () => {
    const page = await render({ http: true, pending: true });
    const ctrl = page.ctrl!;
    flushFixture(
      expectContractRequest(ctrl, { method: 'GET', url: 'v1/Roles/get-role?roleId=108' }),
      'get-all-roles.response',
    );
    ctrl
      .expectOne('v1/Roles/get-roleMenu-byRoleId?roleId=108')
      .flush({ status: 'IP-S-0001', statusCode: '20000', message: 'Success', data: roleMenus });
    await page.settle();
    await page.toggleActive();
    await page.saveFromLastStep();
    flushFixture(
      expectContractRequest(ctrl, {
        method: 'PUT',
        url: 'v1/Roles/update-role',
        fixture: 'update-role.request',
      }),
      'envelope-success',
    );
    await page.settle();
    expect(page.success).toHaveBeenCalledWith('Role saved');
    ctrl.verify();
  });
});
