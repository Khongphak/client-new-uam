import { RoleMenuItem, RoleRecord } from '../../shared/interfaces';
import { menuKey, place, ROOT } from './menu-structure';
import { RoleEditorStore, ROLE_DESCRIPTION_MAX, validateRoleInfo } from './role-editor-store';

describe('validateRoleInfo (UAM-ROL-01)', () => {
  const ok = { systemId: 's1', roleName: 'Claim Officer', description: '', active: true };

  it('accepts a system and a name; description is optional', () => {
    expect(validateRoleInfo(ok)).toEqual({});
  });

  it('requires a system', () => {
    expect(validateRoleInfo({ ...ok, systemId: '' }).systemId).toBeTruthy();
  });

  it('requires a name, and a name of only spaces does not count', () => {
    expect(validateRoleInfo({ ...ok, roleName: '' }).roleName).toBeTruthy();
    expect(validateRoleInfo({ ...ok, roleName: '   ' }).roleName).toBeTruthy();
  });

  it('caps the description at the length the form allows', () => {
    const long = 'x'.repeat(ROLE_DESCRIPTION_MAX + 1);
    expect(validateRoleInfo({ ...ok, description: long }).description).toBeTruthy();
    expect(validateRoleInfo({ ...ok, description: 'x'.repeat(ROLE_DESCRIPTION_MAX) })).toEqual({});
  });
});

describe('RoleEditorStore', () => {
  const fill = (s: RoleEditorStore) =>
    s.patchInfo({ systemId: 's1', roleName: 'Claim Officer', description: 'd' });

  it('starts on Role info, active by default, with no error shown yet', () => {
    const s = new RoleEditorStore();
    expect(s.step()).toBe(0);
    expect(s.info().active).toBe(true);
    expect(s.shownErrors()).toEqual({});
  });

  it('refuses Next while required fields are empty and then shows the errors', () => {
    const s = new RoleEditorStore();
    expect(s.next()).toBe(false);
    expect(s.step()).toBe(0);
    expect(Object.keys(s.shownErrors()).sort()).toEqual(['roleName', 'systemId']);
  });

  it('moves to step 2 when valid, and Back keeps what was typed', () => {
    const s = new RoleEditorStore();
    fill(s);
    expect(s.next()).toBe(true);
    expect(s.step()).toBe(1);
    s.back();
    expect(s.step()).toBe(0);
    expect(s.info()).toMatchObject({ systemId: 's1', roleName: 'Claim Officer', description: 'd' });
  });

  it('does not go past the last step or before the first', () => {
    const s = new RoleEditorStore();
    fill(s);
    s.next();
    s.next();
    expect(s.next()).toBe(false);
    expect(s.step()).toBe(2);
    s.goTo(0);
    s.back();
    expect(s.step()).toBe(0);
  });

  it('goTo may go back freely but not forward past an invalid Role info', () => {
    const s = new RoleEditorStore();
    s.goTo(2);
    expect(s.step()).toBe(0);
    expect(s.shownErrors().roleName).toBeTruthy();
    fill(s);
    s.goTo(2);
    expect(s.step()).toBe(2);
    s.goTo(0);
    expect(s.step()).toBe(0);
  });

  it('drops an error as soon as the field is fixed', () => {
    const s = new RoleEditorStore();
    s.next();
    s.patchInfo({ roleName: 'A' });
    expect(s.shownErrors().roleName).toBeUndefined();
    expect(s.shownErrors().systemId).toBeTruthy();
  });
});

describe('RoleEditorStore menu structure (UAM-ROL-02)', () => {
  it('keeps the structure when other info changes, drops it when the system changes', () => {
    const s = new RoleEditorStore();
    s.patchInfo({ systemId: 's1' });
    s.editStructure((st) => place(st, menuKey(1), ROOT, 0));
    s.patchInfo({ roleName: 'A' });
    expect(s.structure().items[ROOT]).toEqual([menuKey(1)]);
    s.patchInfo({ systemId: 's1' });
    expect(s.structure().items[ROOT]).toEqual([menuKey(1)]);
    s.patchInfo({ systemId: 's2' });
    expect(s.structure().items[ROOT]).toEqual([]);
  });
});

describe('RoleEditorStore permissions (UAM-ROL-03)', () => {
  it('keeps the grants while the system stays, drops them when it changes', () => {
    const s = new RoleEditorStore();
    s.patchInfo({ systemId: 's1' });
    s.editPermissions(() => ({ 1: ['view'] }));
    s.patchInfo({ roleName: 'A', systemId: 's1' });
    expect(s.permissions()).toEqual({ 1: ['view'] });
    s.patchInfo({ systemId: 's2' });
    expect(s.permissions()).toEqual({});
  });
});

describe('RoleEditorStore add-role request (UAM-ROL-04)', () => {
  const menus = [
    { menuId: 1, screenName: 'Claims', functional: ['add', 'view', 'edit'], imageId: 2 },
    { menuId: 2, screenName: 'Gone', functional: ['view'], imageId: 3 },
  ];

  it('maps info + structure + grants to the add-role body (trimmed name, functional order, offered menus only)', () => {
    const s = new RoleEditorStore();
    s.patchInfo({ systemId: 's1', roleName: '  Claim Officer ', description: ' d ' });
    s.editStructure((st) => place(place(st, menuKey(1), ROOT, 0), menuKey(9), ROOT, 1));
    s.editPermissions(() => ({ 1: ['view', 'add', 'delete'] }));
    expect(s.addRoleRequest(menus)).toEqual({
      systemId: 's1',
      roleName: 'Claim Officer',
      description: ' d ',
      status: 'Active',
      menus: [{ sortOrder: 1, imageGroupId: 2, menuId: 1, permission: '[add,view]' }],
    });
  });
});

describe('RoleEditorStore edit mode (UAM-ROL-05)', () => {
  const role = {
    id: 108,
    systemId: 's1',
    systemName: 'Claim',
    roleName: 'Claim Officer',
    description: null,
    status: 'Inactive',
  } as RoleRecord;
  const item = (over: Partial<RoleMenuItem>): RoleMenuItem => ({
    roleId: 108,
    roleMenuId: 1,
    menuId: 1,
    parentId: 0,
    groupName: null,
    screenName: 'Claims',
    sortOrder: 1,
    permission: '[view]',
    functional: '[add,view]',
    imageGroupId: 2,
    groupMenus: [],
    ...over,
  });
  const menus = [{ menuId: 1, screenName: 'Claims', functional: ['add', 'view'], imageId: 2 }];

  it('starts in add mode (no role id)', () => {
    expect(new RoleEditorStore().roleId()).toBeNull();
  });

  it('load() fills Role info (null description → empty, status → switch) and the tree', () => {
    const s = new RoleEditorStore();
    s.load(role, [item({})]);
    expect(s.roleId()).toBe(108);
    expect(s.info()).toEqual({
      systemId: 's1',
      roleName: 'Claim Officer',
      description: '',
      active: false,
    });
    expect(s.structure().items[ROOT]).toEqual([menuKey(1)]);
    expect(s.permissions()).toEqual({ 1: ['view'] });
    expect(s.step()).toBe(0);
  });

  it('only the status "Active" turns the switch on', () => {
    const s = new RoleEditorStore();
    s.load({ ...role, status: 'Active' }, []);
    expect(s.info().active).toBe(true);
  });

  it('updateRoleRequest() = id + the add-role fields, status from the switch, loaded ids echoed', () => {
    const s = new RoleEditorStore();
    s.load(role, [item({})]);
    s.patchInfo({ roleName: ' Claim Lead ', description: 'd', active: true });
    s.editPermissions((p) => ({ ...p, 1: ['add', 'view'] }));
    expect(s.updateRoleRequest(menus)).toEqual({
      id: 108,
      systemId: 's1',
      roleName: 'Claim Lead',
      description: 'd',
      status: 'Active',
      menus: [
        {
          sortOrder: 1,
          imageGroupId: 2,
          roleId: 108,
          roleMenuId: 1,
          parentId: 0,
          menuId: 1,
          permission: '[add,view]',
        },
      ],
    });
    s.patchInfo({ active: false });
    expect(s.updateRoleRequest(menus).status).toBe('Inactive');
  });
});
