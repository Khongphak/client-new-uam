import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';

import { HomeApi } from '../../access/api/home-api';
import { Session } from '../../core/session';
import { ButtonDirective } from 'primeng/button';

import { USysCard, USysGrid } from '../../shared/detail';
import { UState } from '../../shared/ui/state';
import { USkel } from '../../shared/ui/skeleton';

/** Landing page: one card per system the signed-in user can open. */
@Component({
  selector: 'app-home-page',
  imports: [ButtonDirective, USysGrid, USysCard, UState, USkel],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  readonly #profile = inject(Session).profile;
  readonly #api = inject(HomeApi);

  protected readonly firstName = computed(() => this.#profile()?.firstName ?? '');

  protected readonly systems = rxResource({
    params: () => this.#profile()?.userName,
    stream: ({ params }) => (params ? this.#api.getUserSystems(params) : EMPTY),
    defaultValue: [],
  });

  /** `value()` throws while the resource is in error state; the error dialog (UAM-ERR-03) reports that failure. */
  protected readonly items = computed(() => (this.systems.hasValue() ? this.systems.value() : []));

  /** Exactly one of these shows; a failed load stays `error` until Try again gives data. */
  protected readonly view = computed<'loading' | 'error' | 'empty' | 'list'>(() => {
    if (this.systems.error()) return 'error';
    if (!this.systems.hasValue() || this.systems.isLoading()) return 'loading';
    return this.items().length === 0 ? 'empty' : 'list';
  });

  protected readonly skeletons = [0, 1, 2, 3, 4, 5];

  protected readonly summary = computed(() => {
    switch (this.view()) {
      case 'loading':
        return 'Loading your systems…';
      case 'empty':
        return 'You have no systems yet.';
      case 'list': {
        const n = this.items().length;
        return `${n} ${n === 1 ? 'system' : 'systems'} you can open`;
      }
      default:
        return '';
    }
  });

  protected retry(): void {
    this.systems.reload();
  }
}
