import { BIRD_HEIGHT, BIRD_PIXELS, BIRD_WIDTH } from './bird-sprite';
import { BIRD_X, Engine, Obstacle, OBSTACLE_WIDTH, WORLD } from './engine';

const SMOG = [154, 140, 84];
const CLEAN_SKY = [110, 190, 235];
const DEAD_GRASS = [104, 92, 52];
const GREEN_GRASS = [64, 160, 64];
const BIRD_SCALE = 2;
/** Score auquel l'air est entièrement dépollué. */
const CLEAN_SCORE = 15;
const FACTORY_SPACING = 200;

/** Dessine une partie. Plus le score monte, plus le ciel se dégage. */
export class Renderer {
  private cleanliness = 0;
  private time = 0;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly reducedMotion: boolean,
  ) {}

  draw(engine: Engine, dt: number): void {
    this.time += dt;
    const goal = Math.min(engine.score / CLEAN_SCORE, 1);
    this.cleanliness += (goal - this.cleanliness) * Math.min(1, dt * 3);

    this.drawSky(engine.distance);
    engine.obstacles.forEach((obstacle) => this.drawObstacle(obstacle));
    this.drawGround(engine);
    this.drawBird(engine);
  }

  private drawSky(distance: number): void {
    this.rect(mix(SMOG, CLEAN_SKY, this.cleanliness), 0, 0, WORLD.width, WORLD.height);
    this.ctx.globalAlpha = this.cleanliness;
    this.rect('#ffe060', 400, 28, 28, 28);
    this.rect('#ffe060', 396, 32, 36, 20);
    this.ctx.globalAlpha = 1;

    // Usines à l'horizon, plus lentes que le premier plan.
    const color = mix([128, 116, 74], [130, 178, 200], this.cleanliness);
    const offset = this.reducedMotion ? 0 : (distance * 0.25) % FACTORY_SPACING;
    for (let x = -offset; x < WORLD.width; x += FACTORY_SPACING) {
      this.rect(color, x + 30, 195, 90, 45);
      this.rect(color, x + 42, 160, 12, 35);
      this.rect(color, x + 74, 146, 12, 49);
    }
  }

  private drawGround({ distance, obstacles }: Engine): void {
    const { width, height, ground } = WORLD;
    this.rect(mix(DEAD_GRASS, GREEN_GRASS, this.cleanliness), 0, ground, width, height - ground);
    this.rect('rgba(0, 0, 0, 0.35)', 0, ground, width, 2);
    for (let x = -(distance % 24); x < width; x += 24) {
      this.rect('rgba(0, 0, 0, 0.15)', x, ground + 8, 12, 3);
    }
    // Une fleur pousse derrière chaque cheminée franchie.
    obstacles.filter((o) => o.passed).forEach((o) => this.drawFlower(o.x + OBSTACLE_WIDTH + 14));
  }

  private drawFlower(x: number): void {
    const y = WORLD.ground + 2;
    this.rect('#207020', x - 1, y - 12, 2, 12);
    this.rect('#ff70b0', x - 5, y - 16, 10, 4);
    this.rect('#ff70b0', x - 2, y - 19, 4, 10);
    this.rect('#ffe060', x - 2, y - 16, 4, 4);
  }

  private drawObstacle({ x, top, bottom, passed }: Obstacle): void {
    const w = OBSTACLE_WIDTH;
    // Tuyau de rejets toxiques
    this.rect('#000000', x + 2, 0, w - 4, top);
    this.rect('#58803c', x + 3, 0, w - 6, top);
    this.rect('#88b060', x + 7, 0, 4, top);
    this.rect('#000000', x, top - 12, w, 12);
    this.rect('#58803c', x + 1, top - 11, w - 2, 10);
    this.rect('#88b060', x + 6, top - 11, 4, 10);

    // Cheminée en brique
    this.rect('#000000', x + 2, bottom, w - 4, WORLD.ground - bottom);
    this.rect('#a04830', x + 3, bottom, w - 6, WORLD.ground - bottom);
    for (let row = bottom + 18; row < WORLD.ground; row += 8) {
      this.rect('#702c1c', x + 3, row, w - 6, 1);
    }
    this.rect('#000000', x, bottom, w, 12);
    this.rect('#ffffff', x + 1, bottom + 1, w - 2, 10);
    this.rect('#c01818', x + 1, bottom + 4, w - 2, 4);

    // Un obstacle franchi ne pollue plus.
    if (!passed && !this.reducedMotion) {
      this.drawEmissions(x + w / 2, top, bottom);
    }
  }

  /** Gouttes et fumée : décoratives, elles ne blessent pas l'oiseau. */
  private drawEmissions(x: number, top: number, bottom: number): void {
    for (let i = 0; i < 3; i++) {
      const age = (this.time * 0.8 + i / 3) % 1;
      this.ctx.globalAlpha = 1 - age;
      this.rect('#7cfc00', x - 8 + i * 7, top + age * 26, 3, 4);
      const size = 5 + age * 9;
      this.ctx.globalAlpha = (1 - age) * 0.5;
      this.rect('#404038', x + age * 12 - size / 2, bottom - age * 28 - size / 2, size, size);
    }
    this.ctx.globalAlpha = 1;
  }

  private drawBird({ bird, phase }: Engine): void {
    const hover = phase === 'ready' && !this.reducedMotion ? Math.sin(this.time * 5) * 4 : 0;
    this.ctx.save();
    this.ctx.translate(BIRD_X, Math.round(bird.y + hover));
    this.ctx.rotate(Math.min(Math.max(bird.vy / 500, -0.4), 1.2));
    const left = (-BIRD_WIDTH * BIRD_SCALE) / 2;
    const top = (-BIRD_HEIGHT * BIRD_SCALE) / 2;
    for (const { x, y, color } of BIRD_PIXELS) {
      this.rect(color, left + x * BIRD_SCALE, top + y * BIRD_SCALE, BIRD_SCALE, BIRD_SCALE);
    }
    // Aile levée pendant la montée, baissée en descente.
    this.rect('#801010', -10, bird.vy < 0 ? 2 : -4, 8, 4);
    this.ctx.restore();
  }

  private rect(color: string, x: number, y: number, w: number, h: number): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
}

function mix(from: number[], to: number[], ratio: number): string {
  return `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * ratio)).join(', ')})`;
}
