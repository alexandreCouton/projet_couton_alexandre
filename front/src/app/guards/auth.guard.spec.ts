import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { beforeEach, describe, expect, it } from 'vitest';
import { Login } from '../store/auth/auth.actions';
import { AuthState } from '../store/auth/auth.state';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let store: Store;
  const run = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/pollutions/new' } as RouterStateSnapshot),
    );

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideStore([AuthState])] });
    store = TestBed.inject(Store);
  });

  it('allows access when authenticated', () => {
    store.dispatch(
      new Login({
        accessToken: 'a',
        refreshToken: 'r',
        user: { id: 1, login: 'l', lastName: 'L', firstName: 'F', email: 'e@e.fr' },
      }),
    );
    expect(run()).toBe(true);
  });

  it('redirects to /login with returnUrl otherwise', () => {
    const result = run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/login?returnUrl=%2Fpollutions%2Fnew',
    );
  });
});
