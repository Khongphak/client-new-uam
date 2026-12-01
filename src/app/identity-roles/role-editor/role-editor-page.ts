import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Steps } from 'primeng/steps';
import { map, switchMap } from 'rxjs';

import { parseListString } from '../../shared/list-string';
import { UBack } from '../../shared/ui';
import { USwitchRow } from '../../shared/ui/switch-row';
import { UToastService } from '../../shared/ui/toast';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { SystemApi } from '../../system-catalog/api/system-api';
import { RoleApi } from '../api/role-api';
import { MenuStructureStep } from './menu-structure-step';
import { PermissionsStep } from './permissions-step';
import { ROLE_DESCRIPTION_MAX, ROLE_STEPS, RoleEditorStore } from './role-editor-store';

/**
 * Add role: 3 steps (Role info, Menus & groups, Permissions) — progress bar on a phone.
 * This page owns the frame and the Role info step; Menus & groups (UAM-ROL-02) and Permissions (UAM-ROL-03) are their own components.
 * Save role (step 3) sends `add-role` (UAM-ROL-04). A failed save is explained by the central error dialog.
 */
@Component({
  selector: 'app-role-editor-page',
  imports: [ButtonDirective, MenuStructureStep, PermissionsStep, RouterLink, Steps, UBack, USwitchRow],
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
  readonly #roleApi = inject(RoleApi);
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
        switchMap((menus) => this.#roleApi.add(this.store.addRoleRequest(menus))),
      )
      .subscribe({
        next: () => {
          this.#toast.success('Role created');
          void this.#router.navigate(['/setting/users-setting'], { fragment: 'roles' });
        },
        error: () => this.saving.set(false),
      });
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
