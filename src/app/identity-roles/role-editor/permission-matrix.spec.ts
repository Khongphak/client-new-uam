import {
  addGroup,
  emptyStructure,
  menuKey,
  MenuOption,
  MenuStructure,
  place,
  ROOT,
} from './menu-structure';
import {
  functionColumns,
  grantedFor,
  grantsOf,
  permissionBlocks,
  Permissions,
  selection,
  setGrants,
  toggleAll,
} from './permission-matrix';

const opt = (menuId: number, functional: string[]): MenuOption => ({
  menuId,
  screenName: `Menu ${menuId}`,
  functional,
  imageId: 0,
});
const m1 = opt(1, ['view', 'add', 'edit']);
const m2 = opt(2, ['view', 'export']);
const m3 = opt(3, ['view', 'approve']);

/** root: [m1, Claims[ m2, Approval[ m3 ] ]] */
function tree(): MenuStructure {
  let s = emptyStructure();
  s = place(s, menuKey(1), ROOT, 0);
  const claims = addGroup(s, ROOT, { name: 'Claims', imageGroupId: 7 });
  s = claims.structure;
  s = place(s, menuKey(2), claims.key!, 0);
  const approval = addGroup(s, claims.key!, { name: 'Approval', imageGroupId: 8 });
  s = place(approval.structure, menuKey(3), approval.key!, 0);
  return s;
}

describe('permission-matrix (UAM-ROL-03)', () => {
  it('lists menus in tree order, one block per place, labelled with the group path', () => {
    const blocks = permissionBlocks(tree(), [m1, m2, m3]);
    expect(blocks.map((b) => [b.label, b.menus.map((m) => m.menuId)])).toEqual([
      ['Top level (no group)', [1]],
      ['Claims', [2]],
      ['Claims › Approval', [3]],
    ]);
  });

  it('starts a new block when a place comes back after a sub group, and skips menus no longer offered', () => {
    let s = tree();
    s = place(s, menuKey(4), 'g1', 2); // after the Approval sub group
    const blocks = permissionBlocks(s, [m1, m2, m3]);
    expect(blocks.map((b) => b.label)).toEqual([
      'Top level (no group)',
      'Claims',
      'Claims › Approval',
    ]);
    const withFour = permissionBlocks(s, [m1, m2, m3, opt(4, ['view'])]);
    expect(withFour.map((b) => b.label)).toEqual([
      'Top level (no group)',
      'Claims',
      'Claims › Approval',
      'Claims',
    ]);
  });

  it('builds the columns from the functions the menus have (any number), in the order first met', () => {
    expect(functionColumns([m1, m2, m3])).toEqual(['view', 'add', 'edit', 'export', 'approve']);
    expect(functionColumns([])).toEqual([]);
  });

  it('a column only covers menus that offer the function', () => {
    expect(grantsOf([m1, m2, m3], 'export')).toEqual([[2, 'export']]);
    expect(grantsOf([m2])).toEqual([
      [2, 'view'],
      [2, 'export'],
    ]);
  });

  it('header "select all" gives the function to every menu that has it, then takes it away', () => {
    const col = grantsOf([m1, m2, m3], 'view');
    let p: Permissions = {};
    p = toggleAll(p, col);
    expect(p).toEqual({ 1: ['view'], 2: ['view'], 3: ['view'] });
    expect(selection(p, col)).toBe('all');
    p = toggleAll(p, col);
    expect(selection(p, col)).toBe('none');
  });

  it('group "select all" gives every function of every menu in the group', () => {
    const p = toggleAll({}, grantsOf([m1]));
    expect(grantedFor(p, m1)).toEqual(['view', 'add', 'edit']);
    expect(p[2]).toBeUndefined();
  });

  it('taking one cell off makes the related headers partial, and a partial header selects all', () => {
    const all = grantsOf([m1, m2]);
    let p = setGrants({}, all, true);
    p = setGrants(p, [[1, 'view']], false);
    expect(selection(p, all)).toBe('some');
    expect(selection(p, grantsOf([m1, m2], 'view'))).toBe('some');
    expect(selection(p, grantsOf([m1, m2], 'export'))).toBe('all');
    expect(selection(toggleAll(p, all), all)).toBe('all');
  });

  it('an empty list is never "all"', () => {
    expect(selection({}, [])).toBe('none');
  });

  it("sends a menu's grants in its own function order and never one it does not offer", () => {
    const p: Permissions = { 1: ['edit', 'view', 'delete'] };
    expect(grantedFor(p, m1)).toEqual(['view', 'edit']);
    expect(grantedFor(p, m2)).toEqual([]);
  });
});
