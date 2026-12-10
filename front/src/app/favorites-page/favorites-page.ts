import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { AppWindow } from '../shared/app-window/app-window';
import { ConfirmBox } from '../shared/confirm-box/confirm-box';
import { FavoriteToggle } from '../shared/favorite-toggle/favorite-toggle';
import { HighlightPollutionDirective } from '../shared/highlight-pollution.directive';
import { PollutionLevelPipe } from '../shared/pollution-level.pipe';
import { ToastService } from '../shared/toast/toast.service';
import { ClearFavorites } from '../store/favorites/favorites.actions';
import { FavoritesState } from '../store/favorites/favorites.state';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-favorites-page',
  imports: [
    DatePipe,
    RouterLink,
    AppWindow,
    ConfirmBox,
    FavoriteToggle,
    PollutionLevelPipe,
    HighlightPollutionDirective,
  ],
  templateUrl: './favorites-page.html',
  styleUrl: '../pollution-list/pollution-list.css',
})
export class FavoritesPage {
  private readonly store = inject(Store);
  private readonly toast = inject(ToastService);

  protected readonly favorites = this.store.selectSignal(FavoritesState.favorites);
  protected readonly count = this.store.selectSignal(FavoritesState.countFavorites);
  protected readonly confirmingClear = signal(false);

  protected clearAll(): void {
    this.store.dispatch(new ClearFavorites()).subscribe(() => {
      this.confirmingClear.set(false);
      this.toast.show('Tous les favoris ont été supprimés.', 'trash');
    });
  }
}
