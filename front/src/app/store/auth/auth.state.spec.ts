import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { beforeEach, describe, expect, it } from 'vitest';
import { LoginResponse } from '../../models/user.model';
import { Login, Logout, UpdateAccessToken } from './auth.actions';
import { AuthState } from './auth.state';

const session: LoginResponse = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  user: { id: 1, login: 'jdoe', lastName: 'Doe', firstName: 'John', email: 'j@doe.fr' },
};

describe('AuthState', () => {
  let store: Store;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideStore([AuthState])] });
    store = TestBed.inject(Store);
  });

  it('stores user and tokens on login', () => {
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    store.dispatch(new Login(session));
    expect(store.selectSnapshot(AuthState.user)).toEqual(session.user);
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('access-1');
    expect(store.selectSnapshot(AuthState.refreshToken)).toBe('refresh-1');
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(true);
    expect(store.selectSnapshot(AuthState.username)).toBe('John Doe');
  });

  it('clears everything on logout', () => {
    store.dispatch([new Login(session), new Logout()]);
    expect(store.selectSnapshot(AuthState.user)).toBeNull();
    expect(store.selectSnapshot(AuthState.accessToken)).toBeNull();
    expect(store.selectSnapshot(AuthState.refreshToken)).toBeNull();
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
  });

  it('replaces the access token and keeps the rest', () => {
    store.dispatch([new Login(session), new UpdateAccessToken('access-2')]);
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('access-2');
    expect(store.selectSnapshot(AuthState.refreshToken)).toBe('refresh-1');
    expect(store.selectSnapshot(AuthState.user)).toEqual(session.user);
  });

  it('ignores a token update after logout', () => {
    store.dispatch([new Login(session), new Logout(), new UpdateAccessToken('late')]);
    expect(store.selectSnapshot(AuthState.accessToken)).toBeNull();
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
  });
});
