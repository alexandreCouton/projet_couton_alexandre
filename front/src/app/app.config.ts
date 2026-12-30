import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { mockApiInterceptor } from './mocks/mock-api.interceptor';
import { AuthState } from './store/auth/auth.state';
import { FavoritesState } from './store/favorites/favorites.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideStore(
      [AuthState, FavoritesState],
      withNgxsStoragePlugin({ keys: ['auth', 'favorites'] }),
    ),
    provideHttpClient(
      withInterceptors([authInterceptor, ...(environment.mockApi ? [mockApiInterceptor] : [])]),
    ),
  ],
};
