import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { USysCard, USysGrid } from '../../shared/detail';
import { buildShellMenu } from '../shell/shell-menu';
import { SHELL_PROFILE } from '../shell/shell-profile';

/** Card copy per Setting destination; which cards show is decided by the sidebar's menu (shared access policy). */
const CARD_COPY: Record<string, { description: string; icon: string }> = {
  'system-setting': {
    description: 'Manage systems, menus and system-to-system links',
    icon: 'pi pi-cog',
  },
  'user-permission': { description: 'Manage roles and users', icon: 'pi pi-users' },
};

/** `/setting`: one card per Setting destination the signed-in user may open. */
@Component({
  selector: 'app-setting-page',
  imports: [USysGrid, USysCard, RouterLink],
  templateUrl: './setting-page.html',
  styleUrl: './setting-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingPage {
  readonly #profile = inject(SHELL_PROFILE);

  protected readonly cards = computed(() => {
    const p = this.#profile();
    if (!p) return [];
    const group = buildShellMenu(p.uamRole, p.systemAdmin).find((m) => m.id === 'setting');
    return (group?.children ?? []).flatMap((c) =>
      c.route && CARD_COPY[c.id] ? [{ id: c.id, name: c.label, route: c.route, ...CARD_COPY[c.id] }] : [],
    );
  });
}
