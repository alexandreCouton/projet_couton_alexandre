import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { Pollution } from '../../models/pollution.model';
import { AddFavorite, ClearFavorites, RemoveFavorite, ToggleFavorite } from './favorites.actions';

export interface FavoritesStateModel {
  items: Pollution[];
}

const sameId = (a: number | string | undefined, b: number | string | undefined) =>
  a != null && b != null && String(a) === String(b);

@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: { items: [] },
})
@Injectable()
export class FavoritesState {
  @Selector()
  static favorites(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  @Action(AddFavorite)
  add(ctx: StateContext<FavoritesStateModel>, { pollution }: AddFavorite): void {
    const { items } = ctx.getState();
    if (pollution.id == null || items.some((p) => sameId(p.id, pollution.id))) {
      return;
    }
    ctx.setState({ items: [...items, { ...pollution, photoUrl: null }] });
  }

  @Action(RemoveFavorite)
  remove(ctx: StateContext<FavoritesStateModel>, { pollutionId }: RemoveFavorite): void {
    ctx.setState({ items: ctx.getState().items.filter((p) => !sameId(p.id, pollutionId)) });
  }

  @Action(ClearFavorites)
  clear(ctx: StateContext<FavoritesStateModel>): void {
    ctx.setState({ items: [] });
  }

  @Action(ToggleFavorite)
  toggle(ctx: StateContext<FavoritesStateModel>, { pollution }: ToggleFavorite) {
    const present = ctx.getState().items.some((p) => sameId(p.id, pollution.id));
    return ctx.dispatch(present ? new RemoveFavorite(pollution.id!) : new AddFavorite(pollution));
  }
}
