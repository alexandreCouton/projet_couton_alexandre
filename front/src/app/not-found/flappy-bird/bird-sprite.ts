const PALETTE: Record<string, string> = {
  R: '#c01818',
  C: '#f0d8b0',
  Y: '#f0b000',
  W: '#ffffff',
  K: '#000000',
};

const ROWS = [
  '...RR.....',
  '..RRRR....',
  '.RRRRRRR..',
  'RRKKRRKK..',
  'RRRWKRWK..',
  'RRRRYYYY..',
  'RRCCYYY...',
  '.CCCCCR...',
  '..CCCC....',
];

export const BIRD_WIDTH = ROWS[0].length;
export const BIRD_HEIGHT = ROWS.length;

/** Oiseau en pixel art, partagé par la page 404 (SVG) et le jeu (canvas). */
export const BIRD_PIXELS = ROWS.flatMap((row, y) =>
  [...row].flatMap((key, x) => (key === '.' ? [] : [{ x, y, color: PALETTE[key] }])),
);
