import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthService } from './services/auth.service';
import { AuthState } from './store/auth/auth.state';
import { FavoritesState } from './store/favorites/favorites.state';
import { ToastOutlet } from './shared/toast/toast-outlet';
import { WindowManager } from './shared/window-manager.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly windowManager = inject(WindowManager);
  private readonly store = inject(Store);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  protected readonly username = this.store.selectSignal(AuthState.username);
  protected readonly favoritesCount = this.store.selectSignal(FavoritesState.countFavorites);

  protected logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/pollutions');
  }
}
