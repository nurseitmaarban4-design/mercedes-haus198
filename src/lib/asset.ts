/**
 * Resolves a file from /public/assets respecting Vite's base path,
 * so the site works from a GitHub Pages sub-folder (/<repo>/).
 */
const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export function asset(path: string): string {
  return `${BASE}assets/${path.replace(/^\/+/, '')}`;
}
