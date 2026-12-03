import { inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from '../../app.routes';
import { Session } from '../../core/session';
import { UserProfile } from '../../shared/interfaces';
import { SHELL_PROFILE } from '../shell/shell-profile';
import { SettingPage } from './setting-page';

const profile = (uamRole: string, systemAdmin = false): UserProfile => ({
  userId: 1,
  userName: 'u',
  firstName: 'U',
  lastName: 'L',
  position: 'p',
  uamRole,
  systemAdmin,
  userType: 'AD',
});

async function render(p: UserProfile) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: SHELL_PROFILE, useValue: () => p }],
  });
  const fixture = TestBed.createComponent(SettingPage);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const cards = Array.from(el.querySelectorAll('[uSysCard]'));
  return {
    el,
    cards,
    names: cards.map((c) => c.querySelector('b')?.textContent?.trim()),
    hrefs: cards.map((c) => c.getAttribute('href')),
  };
}

describe('SettingPage cards (UAM-SHL-03, TC-RBAC-007)', () => {
  it('DEVELOPER sees System Setting only', async () => {
    const r = await render(profile('DEVELOPER'));
    expect(r.names).toEqual(['System Setting']);
    expect(r.hrefs).toEqual(['/setting/system-setting']);
  });

  it('ADMIN sees System Setting and User & Permission', async () => {
    const r = await render(profile('ADMIN'));
    expect(r.names).toEqual(['System Setting', 'User & Permission']);
    expect(r.hrefs).toEqual(['/setting/system-setting', '/setting/users-setting']);
  });

  it('a super admin sees every card whatever the role', async () => {
    const r = await render(profile('USER', true));
    expect(r.names).toEqual(['System Setting', 'User & Permission']);
  });

  it('shows no card for a role with no Setting destination', async () => {
    const r = await render(profile('AUDIT'));
    expect(r.cards).toEqual([]);
  });

  it('cards are real links with a test id', async () => {
    const r = await render(profile('ADMIN'));
    expect(r.el.querySelector('h1')?.textContent).toContain('Setting');
    expect(r.cards.every((c) => c.tagName === 'A')).toBe(true);
    expect(r.el.querySelector('[data-testid="setting-card-system-setting"]')).not.toBeNull();
  });
});

describe('/setting route (UAM-SHL-03)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        // Same wiring as app.config.ts: the guards read the signed-in profile from the session.
        { provide: SHELL_PROFILE, useFactory: () => inject(Session).profile },
      ],
    });
  });

  async function visit(role: string, url: string, systemAdmin = false): Promise<string> {
    TestBed.inject(Session).signIn('AD', 's', profile(role, systemAdmin), true);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  }

  it.each(['DEVELOPER', 'ADMIN'])('%s stays on /setting (no redirect)', async (role) => {
    expect(await visit(role, '/setting')).toBe('/setting');
  });

  it('keeps a fragment on /setting', async () => {
    expect(await visit('ADMIN', '/setting#users')).toBe('/setting#users');
  });

  it.each(['AUDIT', 'USER'])('%s with no Setting destination gets 403', async (role) => {
    expect(await visit(role, '/setting')).toBe('/forbidden');
  });

  it('a super admin of any role opens /setting', async () => {
    expect(await visit('USER', '/setting', true)).toBe('/setting');
  });

  it('DEVELOPER is still sent to 403 on the User & Permission child', async () => {
    expect(await visit('DEVELOPER', '/setting/users-setting')).toBe('/forbidden');
  });
});
