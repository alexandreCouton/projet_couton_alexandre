import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AppWindow } from '../shared/app-window/app-window';
import { FlappyBird } from './flappy-bird/flappy-bird';
import { BIRD_HEIGHT, BIRD_PIXELS, BIRD_WIDTH } from './flappy-bird/bird-sprite';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-not-found',
  imports: [RouterLink, AppWindow, FlappyBird],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css',
})
export class NotFound {
  /** Chemin demandé ; suit la navigation d'une page inconnue à une autre. */
  protected readonly path = toSignal(
    inject(ActivatedRoute).url.pipe(map((segments) => '/' + segments.map((s) => s.path).join('/'))),
    { initialValue: '/' },
  );

  /** Easter egg : cliquer sur l'oiseau perché sur le 404 lance le jeu. */
  protected readonly playing = signal(false);

  private readonly bird = viewChild<ElementRef<HTMLButtonElement>>('bird');
  private readonly injector = inject(Injector);

  protected readonly birdPixels = BIRD_PIXELS;
  protected readonly birdViewBox = `0 0 ${BIRD_WIDTH} ${BIRD_HEIGHT}`;

  protected quitGame(): void {
    this.playing.set(false);
    // Rend le focus au bouton qui avait ouvert le jeu.
    afterNextRender(() => this.bird()?.nativeElement.focus(), { injector: this.injector });
  }
}
