import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AppWindow } from '../../shared/app-window/app-window';
import { Engine, Phase, STEP, WORLD } from './engine';
import { Renderer } from './renderer';

const MAX_FRAME_S = 0.05;
const BEST_SCORE_KEY = 'flappy-bird-best';
const FLAP_KEYS = [' ', 'Enter', 'ArrowUp'];

/** Mini-jeu caché de la page 404 : un oiseau slalome entre les cheminées d'usine. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-flappy-bird',
  imports: [AppWindow],
  templateUrl: './flappy-bird.html',
  styleUrl: './flappy-bird.css',
})
export class FlappyBird {
  readonly quit = output<void>();

  protected readonly world = WORLD;

  // Copie de l'état du moteur utile au template (le moteur n'est pas réactif).
  protected readonly phase = signal<Phase>('ready');
  protected readonly score = signal(0);
  protected readonly best = signal(Number(localStorage.getItem(BEST_SCORE_KEY)) || 0);
  protected readonly isRecord = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly resultButton = viewChild<ElementRef<HTMLButtonElement>>('resultButton');
  private engine = new Engine();
  private renderer?: Renderer;
  private frame = 0;
  private lastTime = 0;
  private pending = 0;

  constructor() {
    // Fin de partie : le clavier passe directement au bouton « Rejouer ».
    effect(() => this.resultButton()?.nativeElement.focus({ preventScroll: true }));
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.renderer = new Renderer(ctx, reducedMotion);
      canvas.focus({ preventScroll: true });
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame((time) => this.loop(time));
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected restart(): void {
    this.engine = new Engine();
    this.pending = 0;
    this.isRecord.set(false);
    this.sync();
    this.canvas().nativeElement.focus({ preventScroll: true });
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button === 0) {
      this.engine.flap();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Laisse passer les raccourcis du navigateur.
    if (event.altKey || event.ctrlKey || event.metaKey || !FLAP_KEYS.includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      this.engine.flap();
    }
  }

  /** Une touche de vol restée enfoncée ne doit pas relancer la partie. */
  protected ignoreHeldKey(event: KeyboardEvent): void {
    if (event.repeat) {
      event.preventDefault();
    }
  }

  private loop(time: number): void {
    this.frame = requestAnimationFrame((next) => this.loop(next));
    const dt = Math.min(Math.max(time - this.lastTime, 0) / 1000, MAX_FRAME_S);
    this.lastTime = time;
    // Fenêtre réduite dans la barre des tâches : partie en pause.
    if (!this.canvas().nativeElement.clientWidth) {
      return;
    }
    for (this.pending += dt; this.pending >= STEP; this.pending -= STEP) {
      this.engine.step();
    }
    this.renderer?.draw(this.engine, dt);
    this.sync();
  }

  private sync(): void {
    const { phase, score } = this.engine;
    this.phase.set(phase);
    this.score.set(score);
    if (phase === 'lost' && score > this.best()) {
      this.best.set(score);
      this.isRecord.set(true);
      localStorage.setItem(BEST_SCORE_KEY, String(score));
    }
  }
}
