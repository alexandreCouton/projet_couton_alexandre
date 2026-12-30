import { describe, expect, it } from 'vitest';
import { BIRD_RADIUS, Engine, WORLD } from './engine';

const middle = () => 0.5;
const MAX_STEPS = 5000;

/** Advance the engine until the condition is met (or the safety limit is reached). */
function stepUntil(engine: Engine, done: () => boolean, beforeStep?: () => void): void {
  for (let i = 0; i < MAX_STEPS && !done(); i++) {
    beforeStep?.();
    engine.step();
  }
}

describe('Engine', () => {
  it('does not move before the first flap', () => {
    const engine = new Engine(middle);
    const startY = engine.bird.y;

    for (let i = 0; i < 240; i++) engine.step();

    expect(engine.phase).toBe('ready');
    expect(engine.bird.y).toBe(startY);
    expect(engine.obstacles).toHaveLength(0);
  });

  it('starts the game and makes the bird rise on flap', () => {
    const engine = new Engine(middle);
    const startY = engine.bird.y;

    engine.flap();
    for (let i = 0; i < 10; i++) engine.step();

    expect(engine.phase).toBe('playing');
    expect(engine.bird.y).toBeLessThan(startY);
  });

  it('ends in the lost phase when the bird falls without flapping', () => {
    const engine = new Engine(middle);
    engine.flap();

    stepUntil(engine, () => engine.phase === 'lost');

    expect(engine.phase).toBe('lost');
    expect(engine.score).toBe(0);
    expect(engine.bird.y).toBe(WORLD.ground - BIRD_RADIUS);
  });

  it('gives exactly one point for a cleared obstacle', () => {
    const engine = new Engine(middle);
    engine.flap();

    // The gap is centered on y = 120: keep the bird around it.
    stepUntil(
      engine,
      () => engine.score >= 1 || engine.phase !== 'playing',
      () => {
        if (engine.bird.y > 130) engine.flap();
      },
    );

    expect(engine.phase).toBe('playing');
    expect(engine.score).toBe(1);
  });

  it('ends the game when the bird hits a pipe', () => {
    const engine = new Engine(middle);
    engine.flap();

    // Staying glued to the ceiling, the bird runs into the upper pipe.
    stepUntil(
      engine,
      () => engine.phase !== 'playing',
      () => engine.flap(),
    );

    expect(engine.phase).toBe('falling');
    expect(engine.score).toBe(0);
    expect(engine.bird.y).toBeLessThan(WORLD.ground - BIRD_RADIUS);
  });

  it('ends the game when the bird hits a chimney', () => {
    // Gap at the top of the screen: the chimney fills the lower part.
    const engine = new Engine(() => 0);
    engine.flap();

    stepUntil(
      engine,
      () => engine.phase !== 'playing',
      () => {
        if (engine.bird.y > 200) engine.flap();
      },
    );

    expect(engine.phase).toBe('falling');
    expect(engine.bird.y).toBeLessThan(WORLD.ground - BIRD_RADIUS);
  });

  it('ignores flap after the crash', () => {
    const engine = new Engine(middle);
    engine.flap();
    stepUntil(engine, () => engine.phase !== 'playing');
    expect(engine.phase).toBe('falling');
    const { vy } = engine.bird;

    engine.flap();
    expect(engine.phase).toBe('falling');
    expect(engine.bird.vy).toBe(vy);

    stepUntil(engine, () => engine.phase === 'lost');
    engine.flap();
    expect(engine.phase).toBe('lost');
  });
});
