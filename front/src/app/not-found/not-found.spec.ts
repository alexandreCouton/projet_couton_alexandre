import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { NotFound } from './not-found';

describe('NotFound', () => {
  beforeEach(() => {
    // jsdom has no canvas: the game must cope with a missing 2d context.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    window.matchMedia ??= (() => ({ matches: false })) as unknown as typeof window.matchMedia;
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => vi.restoreAllMocks());

  it('shows the 404 page with the requested path for an unknown URL', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/does/not/exist', NotFound);
    expect(page).toBeInstanceOf(NotFound);
    expect(harness.routeNativeElement?.querySelector('strong')?.textContent).toBe(
      '/does/not/exist',
    );
  });

  it.each(['/pollutions/1lr', '/pollutions/abc/edit'])(
    'shows the 404 page for the non-numeric id in %s',
    async (url) => {
      const harness = await RouterTestingHarness.create();
      expect(await harness.navigateByUrl(url)).toBeInstanceOf(NotFound);
    },
  );

  it('opens the game when the bird is clicked', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/nope', NotFound);
    const root = harness.routeNativeElement as HTMLElement;
    expect(root.querySelector('app-flappy-bird')).toBeNull();

    root.querySelector<HTMLButtonElement>('.bird')?.click();
    harness.detectChanges();

    expect(root.querySelector('app-flappy-bird')).not.toBeNull();
    expect(root.querySelector('.bird')).toBeNull();
  });
});
