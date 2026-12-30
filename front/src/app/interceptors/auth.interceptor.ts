import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AUTH_URL, AuthService } from '../services/auth.service';
import { Logout } from '../store/auth/auth.actions';
import { AuthState } from '../store/auth/auth.state';

const withToken = (req: HttpRequest<unknown>, token: string) =>
  req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

const isUnauthorized = (err: unknown) => err instanceof HttpErrorResponse && err.status === 401;

/**
 * Ajoute `Authorization: Bearer <token>` aux requêtes vers l'API (hors routes d'authentification).
 * Sur une 401, renouvelle l'access token et rejoue la requête une fois ; si la session
 * n'est plus renouvelable, déconnecte et renvoie vers la page de connexion.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const token = store.selectSnapshot(AuthState.accessToken);
  if (!token || !req.url.startsWith(environment.apiUrl) || req.url.startsWith(AUTH_URL)) {
    return next(req);
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  return next(withToken(req, token)).pipe(
    catchError((err: unknown) => {
      if (!isUnauthorized(err)) {
        return throwError(() => err);
      }
      // Rejoue avec le token courant, sauf si l'utilisateur s'est déconnecté entre-temps.
      const replay = () => {
        const current = store.selectSnapshot(AuthState.accessToken);
        return current ? next(withToken(req, current)) : throwError(() => err);
      };
      if (store.selectSnapshot(AuthState.accessToken) !== token) {
        return replay(); // Déjà renouvelé par une autre requête
      }
      return authService.refresh().pipe(
        catchError((refreshErr: unknown) => {
          if (isUnauthorized(refreshErr)) {
            store.dispatch(new Logout());
            router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
          }
          return throwError(() => refreshErr);
        }),
        switchMap(replay),
      );
    }),
  );
};
