import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngxs/store';
import { Pollution } from '../../models/pollution.model';
import { ToggleFavorite } from '../../store/favorites/favorites.actions';
import { FavoritesState } from '../../store/favorites/favorites.state';
import { ToastService } from '../toast/toast.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-favorite-toggle',
  template: `
    <button
      type="button"
      class="btn btn-icon"
      [class.is-favorite]="isFavorite()"
      [attr.aria-pressed]="isFavorite()"
      [attr.aria-label]="label()"
      [title]="label()"
      [disabled]="pollution().id == null"
      (click)="toggle()"
    >
      <span class="btn-inner"
        ><span class="star" aria-hidden="true">{{ isFavorite() ? '★' : '☆' }}</span>
        @if (showText()) {
          {{ isFavorite() ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
        }
      </span>
    </button>
  `,
  styles: `
    .btn-icon {
      min-width: 0;
      padding: 2px 6px;
    }
    .star {
      display: inline-block;
      width: 1em;
      text-align: center;
      line-height: 1;
    }
    .is-favorite .star {
      color: #c08000;
      text-shadow: 1px 1px 0 var(--dark);
    }
  `,
})
export class FavoriteToggle {
  private readonly store = inject(Store);
  private readonly toast = inject(ToastService);

  readonly pollution = input.required<Pollution>();
  readonly showText = input(false);

  private readonly favorites = this.store.selectSignal(FavoritesState.favorites);

  protected readonly isFavorite = computed(() => {
    const id = this.pollution().id;
    return this.favorites().some((p) => p.id === id);
  });

  protected readonly label = computed(
    () =>
      `${this.isFavorite() ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${this.pollution().titre}`,
  );

  protected toggle(): void {
    const pollution = this.pollution();
    const wasFavorite = this.isFavorite();
    this.store
      .dispatch(new ToggleFavorite(pollution))
      .subscribe(() =>
        this.toast.show(
          wasFavorite
            ? `« ${pollution.titre} » retirée des favoris.`
            : `« ${pollution.titre} » ajoutée aux favoris.`,
          'heart',
        ),
      );
  }
}
