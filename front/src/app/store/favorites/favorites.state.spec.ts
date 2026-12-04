import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { beforeEach, describe, expect, it } from 'vitest';
import { Pollution } from '../../models/pollution.model';
import { AddFavorite, ClearFavorites, RemoveFavorite, ToggleFavorite } from './favorites.actions';
import { FavoritesState } from './favorites.state';

const pollution = (id: number): Pollution => ({
  id,
  titre: `Pollution ${id}`,
  type: 'Plastique',
  description: '',
  dateObservation: '2026-01-01',
  lieu: 'Strasbourg',
  latitude: 48.58,
  longitude: 7.75,
  photoUrl: 'data:image/png;base64,AAAA',
  indiceDangerosite: 3,
});

describe('FavoritesState', () => {
  let store: Store;
  const items = () => store.selectSnapshot(FavoritesState.favorites);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideStore([FavoritesState])] });
    store = TestBed.inject(Store);
  });

  it('adds a favorite without duplicates and drops the photo', () => {
    store.dispatch([new AddFavorite(pollution(1)), new AddFavorite(pollution(1))]);
    expect(items().map((p) => p.id)).toEqual([1]);
    expect(items()[0].photoUrl).toBeNull();
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
  });

  it('ignores pollutions without id', () => {
    store.dispatch(new AddFavorite({ ...pollution(1), id: undefined }));
    expect(items()).toEqual([]);
  });

  it('removes by numeric or string id', () => {
    store.dispatch([new AddFavorite(pollution(1)), new AddFavorite(pollution(2))]);
    store.dispatch(new RemoveFavorite('1'));
    expect(items().map((p) => p.id)).toEqual([2]);
  });

  it('toggles presence', () => {
    store.dispatch(new ToggleFavorite(pollution(1)));
    expect(items()).toHaveLength(1);
    store.dispatch(new ToggleFavorite(pollution(1)));
    expect(items()).toHaveLength(0);
  });

  it('clears all favorites without mutating previous state', () => {
    store.dispatch([new AddFavorite(pollution(1)), new AddFavorite(pollution(2))]);
    const before = items();
    store.dispatch(new ClearFavorites());
    expect(items()).toEqual([]);
    expect(before).toHaveLength(2);
  });
});
