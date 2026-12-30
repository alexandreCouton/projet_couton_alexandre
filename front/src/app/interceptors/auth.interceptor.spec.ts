import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../environments/environment';
import { Login, Logout } from '../store/auth/auth.actions';
import { AuthState } from '../store/auth/auth.state';
import { authInterceptor } from './auth.interceptor';

const API = environment.apiUrl;
const session = {
  accessToken: 'old',
  refreshToken: 'refresh',
  user: { id: 1, login: 'l', lastName: 'L', firstName: 'F', email: 'e@e.fr' },
};

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let store: Store;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideStore([AuthState]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(Store);
  });

  const login = () => store.dispatch(new Login(session));

  it('adds the Bearer header when logged in', () => {
    login();
    http.get(`${API}/pollutions`).subscribe();
    const req = httpMock.expectOne(`${API}/pollutions`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer old');
    req.flush([]);
  });

  it('does not add the header when logged out', () => {
    http.get(`${API}/pollutions`).subscribe();
    const req = httpMock.expectOne(`${API}/pollutions`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('does not add the header to external URLs nor /auth/*', () => {
    login();
    http.get('https://example.com/data').subscribe();
    http.post(`${API}/auth/login`, {}).subscribe();
    const external = httpMock.expectOne('https://example.com/data');
    const auth = httpMock.expectOne(`${API}/auth/login`);
    expect(external.request.headers.has('Authorization')).toBe(false);
    expect(auth.request.headers.has('Authorization')).toBe(false);
    external.flush({});
    auth.flush({});
  });

  it('refreshes once for two concurrent 401s then replays with the new token', () => {
    login();
    const results: unknown[] = [];
    http.get(`${API}/a`).subscribe((r) => results.push(r));
    http.get(`${API}/b`).subscribe((r) => results.push(r));
    httpMock.expectOne(`${API}/a`).flush(null, { status: 401, statusText: 'Unauthorized' });
    httpMock.expectOne(`${API}/b`).flush(null, { status: 401, statusText: 'Unauthorized' });

    const refresh = httpMock.expectOne(`${API}/auth/refresh`);
    expect(refresh.request.body).toEqual({ refreshToken: 'refresh' });
    refresh.flush({ accessToken: 'new' });

    const retryA = httpMock.expectOne(`${API}/a`);
    const retryB = httpMock.expectOne(`${API}/b`);
    expect(retryA.request.headers.get('Authorization')).toBe('Bearer new');
    expect(retryB.request.headers.get('Authorization')).toBe('Bearer new');
    retryA.flush('A');
    retryB.flush('B');
    expect(results).toEqual(['A', 'B']);
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('new');
    httpMock.verify();
  });

  it('logs out and redirects to /login when the refresh fails with 401', () => {
    login();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    let error: unknown;
    http.get(`${API}/a`).subscribe({ error: (e) => (error = e) });
    httpMock.expectOne(`${API}/a`).flush(null, { status: 401, statusText: 'Unauthorized' });
    httpMock
      .expectOne(`${API}/auth/refresh`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
    expect(error).toBeDefined();
    httpMock.verify();
  });

  it('does not replay when the user logged out during the refresh', () => {
    login();
    let status: number | undefined;
    http.delete(`${API}/a`).subscribe({ error: (e) => (status = e.status) });
    httpMock.expectOne(`${API}/a`).flush(null, { status: 401, statusText: 'Unauthorized' });
    store.dispatch(new Logout());
    httpMock.expectOne(`${API}/auth/refresh`).flush({ accessToken: 'new' });

    httpMock.expectNone(`${API}/a`);
    expect(status).toBe(401);
    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
  });

  it('replays a late 401 without refreshing again', () => {
    login();
    http.get(`${API}/a`).subscribe();
    http.get(`${API}/b`).subscribe();
    const lateB = httpMock.expectOne(`${API}/b`);
    httpMock.expectOne(`${API}/a`).flush(null, { status: 401, statusText: 'Unauthorized' });
    httpMock.expectOne(`${API}/auth/refresh`).flush({ accessToken: 'new' });
    httpMock.expectOne(`${API}/a`).flush('A');

    lateB.flush(null, { status: 401, statusText: 'Unauthorized' });
    httpMock.expectNone(`${API}/auth/refresh`);
    const retryB = httpMock.expectOne(`${API}/b`);
    expect(retryB.request.headers.get('Authorization')).toBe('Bearer new');
    retryB.flush('B');
  });
});
