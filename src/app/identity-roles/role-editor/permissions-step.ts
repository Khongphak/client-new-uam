import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { map } from 'rxjs';

import { parseListString } from '../../shared/list-string';
import { MasterDataApi } from '../../system-catalog/api/master-data-api';
import { MenuScreenApi } from '../../system-catalog/api/menu-screen-api';
import { depthOf, MenuOption, ROOT } from './menu-structure';
import {
  functionColumns,
  Grant,
  grantsOf,
  isGranted,
  permissionBlocks,
  selection,
  setGrants,
  toggleAll,
} from './permission-matrix';
import { RoleEditorStore } from './role-editor-store';

/**
 * Step 3 of the role editor: ONE table of menus × functions (desktop), one card per group with a button per
 * function (phone). The columns are the functions the role's menus have (any number); a menu only offers its own.
 * "Select all" sits on every column header and every group.
 */
@Component({
  selector: 'app-permissions-step',
  imports: [CheckboxModule, FormsModule],
  templateUrl: './permissions-step.html',
  styleUrl: './permissions-step.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermissionsStep {
  protected readonly store = inject(RoleEditorStore);
  readonly #menuApi = inject(MenuScreenApi);
  readonly #master = inject(MasterDataApi);

  protected readonly menus = rxResource({
    params: () => this.store.info().systemId || undefined,
    stream: ({ params }) =>
      this.#menuApi.getBySystemId(params).pipe(
        map((list): MenuOption[] =>
          list.map((m) => ({
            menuId: m.id,
            screenName: m.screenName,
            functional: parseListString(m.functional),
            imageId: m.imageId,
          })),
        ),
      ),
  });
  readonly #icons = rxResource({ stream: () => this.#master.getIcons() });

  readonly #blocks = computed(() =>
    permissionBlocks(this.store.structure(), this.menus.hasValue() ? this.menus.value() : []),
  );

  protected readonly columns = computed(() => {
    const p = this.store.permissions();
    const used = this.#blocks().flatMap((b) => b.menus);
    return functionColumns(used).map((fn) => {
      const grants = grantsOf(used, fn);
      return { fn, grants, state: selection(p, grants) };
    });
  });

  protected readonly groups = computed(() => {
    const p = this.store.permissions();
    const s = this.store.structure();
    const fns = this.columns().map((c) => c.fn);
    const icons = this.#icons.hasValue() ? this.#icons.value() : [];
    return this.#blocks().map((b) => {
      const grants = grantsOf(b.menus);
      const imageId = b.place === ROOT ? null : s.groups[b.place]?.imageGroupId;
      const icon = icons.find((i) => i.id === imageId && i.category === 'Menu');
      return {
        place: b.place,
        label: b.label,
        iconSrc: icon ? `data:image/svg+xml;base64,${icon.data}` : null,
        sub: b.place !== ROOT && depthOf(s, b.place) === 2,
        grants,
        state: selection(p, grants),
        given: grants.filter((g) => isGranted(p, g)).length,
        rows: b.menus.map((m) => {
          const cells = fns.map((fn) => {
            const grant: Grant = [m.menuId, fn];
            return { fn, grant, ok: m.functional.includes(fn), on: isGranted(p, grant) };
          });
          const ok = cells.filter((c) => c.ok);
          return {
            menuId: m.menuId,
            name: m.screenName,
            cells,
            ok,
            given: ok.filter((c) => c.on).length,
            missing: cells.filter((c) => !c.ok).map((c) => c.fn),
          };
        }),
      };
    });
  });

  protected toggle(grant: Grant, on: boolean): void {
    this.store.editPermissions((p) => setGrants(p, [grant], !on));
  }

  protected toggleAll(grants: readonly Grant[]): void {
    this.store.editPermissions((p) => toggleAll(p, grants));
  }
}
