import { computed, Injectable, signal } from '@angular/core';

import {
  AddRoleRequest,
  RoleMenuItem,
  RoleRecord,
  UpdateRoleRequest,
} from '../../shared/interfaces';
import { RoleFormValue, toAddRoleRequest, toUpdateRoleRequest } from '../api/role-mapper';
import { fromRoleMenuItems } from '../api/role-menu-tree';
import {
  emptyStructure,
  fromTree,
  MenuOption,
  MenuStructure,
  Permissions,
  ServerIdMap,
  toTree,
} from './menu-structure';

export const ROLE_STEPS = ['Role info', 'Menus & groups', 'Permissions'] as const;
/** The Role info textarea allows 250 characters (artboard RoleEditor). */
export const ROLE_DESCRIPTION_MAX = 250;

export interface RoleInfo {
  readonly systemId: string;
  readonly roleName: string;
  readonly description: string;
  readonly active: boolean;
}

export type RoleInfoErrors = Partial<Record<'systemId' | 'roleName' | 'description', string>>;

export function validateRoleInfo(info: RoleInfo): RoleInfoErrors {
  const errors: { -readonly [K in keyof RoleInfoErrors]: string } = {};
  if (!info.systemId) errors.systemId = 'Select a system.';
  if (!info.roleName.trim()) errors.roleName = 'Enter a role name.';
  if (info.description.length > ROLE_DESCRIPTION_MAX) {
    errors.description = `Description can be at most ${ROLE_DESCRIPTION_MAX} characters.`;
  }
  return errors;
}

/** State of the role editor: current step and the Role info form. Provided by the editor page, so it dies with it. */
@Injectable()
export class RoleEditorStore {
  readonly step = signal(0);
  /** Id of the role being edited; null = Add role. */
  readonly roleId = signal<number | null>(null);
  /** Server ids of the loaded nodes per structure key (edit mode). */
  readonly #ids = signal<ServerIdMap>({});
  readonly info = signal<RoleInfo>({ systemId: '', roleName: '', description: '', active: true });

  /** The single menu structure of step 2. Menus belong to the chosen system, so it restarts when the system changes. */
  readonly structure = signal<MenuStructure>(emptyStructure());
  /** Functions granted per menu id (step 3). Kept for a menu taken out of the structure, so putting it back restores them. */
  readonly permissions = signal<Permissions>({});

  /** Errors stay hidden until the user first tries to move on. */
  readonly #attempted = signal(false);
  readonly errors = computed(() => validateRoleInfo(this.info()));
  readonly shownErrors = computed<RoleInfoErrors>(() => (this.#attempted() ? this.errors() : {}));

  patchInfo(patch: Partial<RoleInfo>): void {
    if (patch.systemId !== undefined && patch.systemId !== this.info().systemId) {
      this.structure.set(emptyStructure());
      this.permissions.set({});
    }
    this.info.update((info) => ({ ...info, ...patch }));
  }

  /** Apply one pure edit from `menu-structure`. */
  editStructure(edit: (s: MenuStructure) => MenuStructure): void {
    this.structure.update(edit);
  }

  /** Apply one pure edit from `permission-matrix`. */
  editPermissions(edit: (p: Permissions) => Permissions): void {
    this.permissions.update(edit);
  }

  /** Edit mode: start from a saved role (`get-role`) and its menu tree (`get-roleMenu-byRoleId`). */
  load(role: RoleRecord, items: readonly RoleMenuItem[]): void {
    const { structure, permissions, ids } = fromTree(fromRoleMenuItems(items));
    this.roleId.set(role.id);
    this.info.set({
      systemId: role.systemId,
      roleName: role.roleName,
      description: role.description ?? '',
      active: role.status === 'Active',
    });
    this.structure.set(structure);
    this.permissions.set(permissions);
    this.#ids.set(ids);
  }

  /** Body of `add-role` from the current state. `menus` = what the system offers now; any other menu is left out. */
  addRoleRequest(menus: readonly MenuOption[]): AddRoleRequest {
    return toAddRoleRequest(this.#form(menus));
  }

  /** Body of `update-role` (edit mode): the add-role fields + `id`, status from the Active switch. */
  updateRoleRequest(menus: readonly MenuOption[]): UpdateRoleRequest {
    return toUpdateRoleRequest(this.roleId() ?? 0, this.#form(menus), this.info().active);
  }

  #form(menus: readonly MenuOption[]): RoleFormValue {
    const { systemId, roleName, description } = this.info();
    return {
      systemId,
      roleName,
      description,
      menus: toTree(this.structure(), menus, this.permissions(), this.#ids()),
    };
  }

  /** Next step; false (and errors shown) when Role info is not valid yet, or already on the last step. */
  next(): boolean {
    if (this.step() >= ROLE_STEPS.length - 1) return false;
    if (!this.#passInfo()) return false;
    this.step.update((n) => n + 1);
    return true;
  }

  back(): void {
    this.step.update((n) => Math.max(0, n - 1));
  }

  /** Jump to a step: backwards is free, forwards needs a valid Role info. */
  goTo(index: number): void {
    const target = Math.min(Math.max(index, 0), ROLE_STEPS.length - 1);
    if (target > 0 && target > this.step() && !this.#passInfo()) return;
    this.step.set(target);
  }

  #passInfo(): boolean {
    this.#attempted.set(true);
    return Object.keys(this.errors()).length === 0;
  }
}
