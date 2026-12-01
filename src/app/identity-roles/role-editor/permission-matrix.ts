import {
  isGroupKey,
  menuIdOf,
  MenuOption,
  MenuStructure,
  Permissions,
  placeLabel,
  ROOT,
} from './menu-structure';

export { grantedFor, type Permissions } from './menu-structure';

// Pure model of the Role editor's "Permissions" step (no Angular).
// Granted functions are kept per menu id (`Permissions`); only functions the menu offers (`functional`) count.

/** One (menu, function) cell. */
export type Grant = readonly [menuId: number, fn: string];

/** Menus that sit next to each other in the same place; blocks keep the tree order. */
export interface PermissionBlock {
  readonly place: string;
  /** "Top level (no group)" / "Claims" / "Claims › Approval". */
  readonly label: string;
  readonly menus: readonly MenuOption[];
}

export type Selection = 'all' | 'some' | 'none';

/** Menus of the structure in tree order, grouped into blocks. Menus no longer offered are skipped. */
export function permissionBlocks(
  s: MenuStructure,
  options: readonly MenuOption[],
): PermissionBlock[] {
  const byId = new Map(options.map((m) => [m.menuId, m]));
  const blocks: { place: string; menus: MenuOption[] }[] = [];
  const walk = (place: string): void => {
    for (const key of s.items[place]) {
      if (isGroupKey(key)) {
        walk(key);
        continue;
      }
      const menu = byId.get(menuIdOf(key));
      if (!menu) continue;
      const last = blocks[blocks.length - 1];
      if (last && last.place === place) last.menus.push(menu);
      else blocks.push({ place, menus: [menu] });
    }
  };
  walk(ROOT);
  return blocks.map((b) => ({
    ...b,
    label: b.place === ROOT ? 'Top level (no group)' : placeLabel(s, b.place),
  }));
}

/** Function columns: every function the given menus offer, in the order first met. */
export function functionColumns(menus: readonly MenuOption[]): string[] {
  return [...new Set(menus.flatMap((m) => m.functional))];
}

/** Every cell the menus can have; with `fn`, only that function's cells. */
export function grantsOf(menus: readonly MenuOption[], fn?: string): Grant[] {
  return menus.flatMap((m) =>
    m.functional.filter((f) => fn === undefined || f === fn).map((f): Grant => [m.menuId, f]),
  );
}

export const isGranted = (p: Permissions, [menuId, fn]: Grant): boolean =>
  (p[menuId] ?? []).includes(fn);

export function selection(p: Permissions, grants: readonly Grant[]): Selection {
  const given = grants.filter((g) => isGranted(p, g)).length;
  if (given === 0) return 'none';
  return given === grants.length ? 'all' : 'some';
}

/** Give (`on`) or take away every grant in the list. */
export function setGrants(p: Permissions, grants: readonly Grant[], on: boolean): Permissions {
  const next: Record<number, readonly string[]> = { ...p };
  for (const [menuId, fn] of grants) {
    const cur = next[menuId] ?? [];
    if (on && !cur.includes(fn)) next[menuId] = [...cur, fn];
    if (!on && cur.includes(fn)) next[menuId] = cur.filter((f) => f !== fn);
  }
  return next;
}

/** "Select all" of a header: all given → take all away; otherwise give all. */
export const toggleAll = (p: Permissions, grants: readonly Grant[]): Permissions =>
  setGrants(p, grants, selection(p, grants) !== 'all');
