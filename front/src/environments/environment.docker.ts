/**
 * Configuration Docker (remplace `environment.ts` via `fileReplacements`).
 * URL relative : nginx redirige /api vers le conteneur de l'API.
 */
export const environment = {
  production: true,
  apiUrl: '/api',
  mockApi: false,
};
