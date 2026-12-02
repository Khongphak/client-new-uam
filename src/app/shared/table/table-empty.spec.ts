import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UTableEmpty } from './table-empty';
import { createTableView } from './table-view';

@Component({
  imports: [UTableEmpty],
  template: `<u-table-empty [view]="view" noun="user" />`,
})
class Host {
  readonly rows = signal<readonly string[]>(['Alpha']);
  readonly view = createTableView<string>({ rows: this.rows, searchText: (r) => [r] });
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const q = (id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  return { fixture, el, q };
}

describe('UTableEmpty', () => {
  it('says "No Data Available" with no reset button when nothing is applied', async () => {
    const { fixture, el, q } = await render();
    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();
    expect(el.textContent).toContain('No Data Available');
    expect(q('empty-reset')).toBeNull();
  });

  it('explains a filtered-out result and Reset filters clears the search', async () => {
    const { fixture, el, q } = await render();
    const { view } = fixture.componentInstance;
    view.setQuery('zzz');
    await fixture.whenStable();
    expect(el.textContent).toContain('No user matches');
    q('empty-reset')!.click();
    await fixture.whenStable();
    expect(view.query()).toBe('');
    expect(view.hasActive()).toBe(false);
  });
});
