import { CanMatchFn } from '@angular/router';

/** Ignore la route si l'identifiant n'est pas un entier : l'URL tombe alors sur la page 404. */
export const numericIdGuard: CanMatchFn = (_route, segments) =>
  /^\d+$/.test(segments[0]?.path ?? '');
