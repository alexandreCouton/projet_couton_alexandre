export const WORLD = { width: 480, height: 270, ground: 240 };
export const BIRD_X = 110;
export const BIRD_RADIUS = 8;
export const OBSTACLE_WIDTH = 34;
/** Pas de simulation fixe : le résultat ne dépend pas du taux de rafraîchissement. */
export const STEP = 1 / 120;

const START_Y = 120;
const GRAVITY = 900;
const FLAP_SPEED = 260;
const SPACING = 170;
/** Hauteur minimale d'une cheminée ou d'un tuyau. */
const MARGIN = 28;
/** Score à partir duquel la difficulté n'augmente plus. */
const MAX_DIFFICULTY_SCORE = 30;
const SPEED = { easy: 125, hard: 185 };
const GAP = { easy: 96, hard: 74 };
/** Évite de relancer une partie en battant des ailes juste après le choc. */
const LOST_DELAY_S = 0.6;

export interface Obstacle {
  x: number;
  /** Bas du tuyau supérieur. */
  top: number;
  /** Haut de la cheminée. */
  bottom: number;
  passed: boolean;
}

export type Phase = 'ready' | 'playing' | 'falling' | 'lost';

/** Moteur du jeu : aucune dépendance au DOM ni à Angular. */
export class Engine {
  phase: Phase = 'ready';
  bird = { y: START_Y, vy: 0 };
  obstacles: Obstacle[] = [];
  score = 0;
  /** Distance parcourue, pour faire défiler le décor. */
  distance = 0;
  private fallTime = 0;

  constructor(private readonly random: () => number = Math.random) {}

  /** Bat des ailes ; le premier battement lance la partie. */
  flap(): void {
    if (this.phase === 'ready') {
      this.phase = 'playing';
      this.addObstacle(WORLD.width);
    }
    if (this.phase === 'playing') {
      this.bird.vy = -FLAP_SPEED;
    }
  }

  step(): void {
    if (this.phase === 'playing') {
      this.moveBird();
      this.moveObstacles();
      if (this.hasCrashed()) {
        this.phase = 'falling';
      }
    } else if (this.phase === 'falling') {
      this.moveBird();
      this.fallTime += STEP;
      if (this.isGrounded() && this.fallTime > LOST_DELAY_S) {
        this.phase = 'lost';
      }
    }
  }

  private moveBird(): void {
    this.bird.vy += GRAVITY * STEP;
    this.bird.y += this.bird.vy * STEP;
    if (this.bird.y < BIRD_RADIUS) {
      this.bird = { y: BIRD_RADIUS, vy: 0 };
    } else if (this.isGrounded()) {
      this.bird = { y: WORLD.ground - BIRD_RADIUS, vy: 0 };
    }
  }

  private moveObstacles(): void {
    const move = this.scaled(SPEED) * STEP;
    this.distance += move;
    for (const obstacle of this.obstacles) {
      obstacle.x -= move;
      if (!obstacle.passed && obstacle.x + OBSTACLE_WIDTH < BIRD_X - BIRD_RADIUS) {
        obstacle.passed = true;
        this.score++;
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x + OBSTACLE_WIDTH > 0);
    const last = this.obstacles.at(-1);
    if (!last || last.x <= WORLD.width - SPACING) {
      this.addObstacle(last ? last.x + SPACING : WORLD.width);
    }
  }

  private addObstacle(x: number): void {
    const gap = this.scaled(GAP);
    const top = MARGIN + this.random() * (WORLD.ground - gap - 2 * MARGIN);
    this.obstacles.push({ x, top, bottom: top + gap, passed: false });
  }

  private hasCrashed(): boolean {
    return this.isGrounded() || this.obstacles.some((o) => this.touches(o));
  }

  private touches({ x, top, bottom }: Obstacle): boolean {
    const dx = BIRD_X - Math.min(Math.max(BIRD_X, x), x + OBSTACLE_WIDTH);
    const { y } = this.bird;
    // Distance du centre de l'oiseau au tuyau (au-dessus) et à la cheminée (en dessous).
    return (
      Math.hypot(dx, Math.max(y - top, 0)) < BIRD_RADIUS ||
      Math.hypot(dx, Math.max(bottom - y, 0)) < BIRD_RADIUS
    );
  }

  private isGrounded(): boolean {
    return this.bird.y >= WORLD.ground - BIRD_RADIUS;
  }

  /** Valeur entre facile et difficile selon le score. */
  private scaled({ easy, hard }: { easy: number; hard: number }): number {
    return easy + (hard - easy) * Math.min(this.score / MAX_DIFFICULTY_SCORE, 1);
  }
}
