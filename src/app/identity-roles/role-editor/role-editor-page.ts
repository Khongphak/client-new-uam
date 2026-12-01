import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Steps } from 'primeng/steps';
import { forkJoin, map, switchMap } from 'rxjs';

import { parseListString } from '../../shared/list-string';
import { UBack, USwitchRow } from '../../shared/ui';
import { UState } from '../../shared/ui/state';
import { UToastService } from '../../shared/ui/toast';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { SystemApi } from '../../system-catalog/api/system-api';
import { RoleApi } from '../api/role-api';
import { MenuStructureStep } from './menu-structure-step';
import { PermissionsStep } from './permissions-step';
import { ROLE_DESCRIPTION_MAX, ROLE_STEPS, RoleEditorStore } from './role-editor-store';

/**
 * Add role (`roles/new`) or edit role (`roles/:id/edit`): 3 steps (Role info, Menus & groups, Permissions) — progress bar on a phone.
 * This page owns the frame and the Role info step; Menus & groups (UAM-ROL-02) and Permissions (UAM-ROL-03) are their own components.
 * Save role (step 3) sends `add-role` (UAM-ROL-04) or, when editing, `update-role` (UAM-ROL-05). Edit mode loads the
 * role first, locks the system and shows the Active switch. A failed save is explained by the central error dialog.
 */
@Component({
  selector: 'app-role-editor-page',
  imports: [
    ButtonDirective,
    MenuStructureStep,
    PermissionsStep,
    RouterLink,
    Steps,
    UBack,
    UState,
    USwitchRow,
  ],
  providers: [RoleEditorStore],
  templateUrl: './role-editor-page.html',
  styleUrl: './role-editor-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleEditorPage {
  protected readonly store = inject(RoleEditorStore);
  protected readonly descriptionMax = ROLE_DESCRIPTION_MAX;

  readonly #systemApi = inject(SystemApi);
  protected readonly systems = rxResource({
    stream: () =>
      this.#systemApi
        .getAll()
        .pipe(map((list) => list.map((s) => ({ id: s.systemId, name: s.systemName.trim() })))),
  });

  readonly #roleApi = inject(RoleApi);
  readonly #routeId = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null,
  });
  /** Edit mode = the route carries an id (`roles/:id/edit`). */
  protected readonly editing = computed(() => this.#routeId() !== null);
  readonly #roleId = computed(() => {
    const id = Number(this.#routeId());
    return Number.isInteger(id) && id > 0 ? id : undefined;
  });
  /** Edit mode: true once the role is in the store, false when the server has no such role. */
  protected readonly loadedRole = rxResource({
    params: () => this.#roleId(),
    stream: ({ params: id }) =>
      forkJoin({ roles: this.#roleApi.getById(id), menus: this.#roleApi.getRoleMenus(id) }).pipe(
        map(({ roles, menus }) => {
          if (roles[0]) this.store.load(roles[0], menus);
          return !!roles[0];
        }),
      ),
  });
  protected readonly notFound = computed(
    () =>
      this.editing() &&
      (this.#roleId() === undefined || (this.loadedRole.hasValue() && !this.loadedRole.value())),
  );
  protected readonly loadFailed = computed(() => this.editing() && !!this.loadedRole.error());
  /** The editor shows: always when adding, after a successful load when editing. */
  protected readonly ready = computed(
    () => !this.editing() || (this.loadedRole.hasValue() && this.loadedRole.value()),
  );

  protected readonly items = ROLE_STEPS.map((label) => ({ label }));
  protected readonly stepLabel = computed(() => ROLE_STEPS[this.store.step()]);
  protected readonly stepCount = ROLE_STEPS.length;
  protected readonly progress = computed(() => `${((this.store.step() + 1) / ROLE_STEPS.length) * 100}%`);
  protected readonly isFirst = computed(() => this.store.step() === 0);
  protected readonly isLast = computed(() => this.store.step() === ROLE_STEPS.length - 1);
  protected readonly nextLabel = computed(() => ROLE_STEPS[Math.min(this.store.step() + 1, ROLE_STEPS.length - 1)]);

  protected readonly systemName = computed(
    () => this.systems.value()?.find((s) => s.id === this.store.info().systemId)?.name ?? '',
  );

  readonly #menuApi = inject(MenuScreenApi);
  readonly #toast = inject(UToastService);
  readonly #router = inject(Router);
  protected readonly saving = signal(false);

  /** Reads the system's menus again so the body holds only menus it still offers, with their current icon/functions. */
  protected save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.#menuApi
      .getBySystemId(this.store.info().systemId)
      .pipe(
        map((list) =>
          list.map((m) => ({
            menuId: m.id,
            screenName: m.screenName,
            functional: parseListString(m.functional),
            imageId: m.imageId,
          })),
        ),
        switchMap((menus) =>
          this.editing()
            ? this.#roleApi.update(this.store.updateRoleRequest(menus))
            : this.#roleApi.add(this.store.addRoleRequest(menus)),
        ),
      )
      .subscribe({
        next: () => {
          this.#toast.success(this.editing() ? 'Role saved' : 'Role created');
          void this.#router.navigate(['/setting/users-setting'], { fragment: 'roles' });
        },
        error: () => this.saving.set(false),
      });
  }

  protected reload(): void {
    this.loadedRole.reload();
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
