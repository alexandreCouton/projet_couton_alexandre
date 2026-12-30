import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Store } from '@ngxs/store';
import { finalize, map, Observable, shareReplay, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/user.model';
import { Login, Logout, UpdateAccessToken } from '../store/auth/auth.actions';
import { AuthState } from '../store/auth/auth.state';

/** Endpoints publics d'authentification : appelés sans access token. */
export const AUTH_URL = `${environment.apiUrl}/auth`;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(Store);

  private refreshing: Observable<string> | null = null;

  /** Connecte l'utilisateur et enregistre la session dans le store. */
  login(request: LoginRequest): Observable<void> {
    return this.http
      .post<LoginResponse>(`${AUTH_URL}/login`, request)
      .pipe(switchMap((response) => this.store.dispatch(new Login(response))));
  }

  /**
   * Obtient un nouvel access token et l'enregistre dans le store.
   * Les requêtes simultanées partagent le même appel.
   */
  refresh(): Observable<string> {
    this.refreshing ??= this.http
      .post<{ accessToken: string }>(`${AUTH_URL}/refresh`, {
        refreshToken: this.store.selectSnapshot(AuthState.refreshToken),
      })
      .pipe(
        switchMap(({ accessToken }) =>
          this.store.dispatch(new UpdateAccessToken(accessToken)).pipe(map(() => accessToken)),
        ),
        finalize(() => (this.refreshing = null)),
        shareReplay(1),
      );
    return this.refreshing;
  }

  /** Déconnecte immédiatement en local, et révoque le refresh token côté serveur. */
  logout(): void {
    const refreshToken = this.store.selectSnapshot(AuthState.refreshToken);
    this.store.dispatch(new Logout());
    if (refreshToken) {
      // Sans réponse du serveur, le token expirera de lui-même.
      this.http.post(`${AUTH_URL}/logout`, { refreshToken }).subscribe({ error: () => {} });
    }
  }
}
