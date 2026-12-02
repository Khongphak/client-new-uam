import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ButtonDirective } from 'primeng/button';

import { UState } from '../ui/state';
import type { TableView } from './table-view';

/**
 * Empty body of a table card (replaces the whole table, no blank header row).
 * Nothing applied: "No Data Available". Search/filter hid every row: a message plus **Reset filters**.
 * `<u-table-empty [view]="view" noun="role" />`
 */
@Component({
  selector: 'u-table-empty',
  imports: [ButtonDirective, UState],
  template: `
    @let v = view();
    <div data-testid="table-empty">
      @if (v.hasActive()) {
        <u-state
          kind="empty"
          icon="pi-search"
          heading="No Data Available"
          [message]="'No ' + noun() + ' matches. Change the search or reset the filters.'"
        >
          <button
            pButton
            uStateActions
            type="button"
            severity="secondary"
            data-testid="empty-reset"
            (click)="v.reset()"
          >
            <i class="pi pi-filter-slash" aria-hidden="true"></i>
            <span>Reset filters</span>
          </button>
        </u-state>
      } @else {
        <u-state kind="empty" heading="No Data Available" message="There is nothing to show yet." />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UTableEmpty<T> {
  readonly view = input.required<TableView<T>>();
  /** Singular noun for the message, e.g. `role` gives "No role matches…". */
  readonly noun = input.required<string>();
}
