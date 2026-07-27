/**
 * Resolves a path under `public/` against the app's deployed base.
 *
 * Vite rewrites absolute asset URLs it finds in CSS `url()`, but a plain
 * string in TypeScript is just a string — it never gets the base prefix. On a
 * GitHub Pages project site (served from /limn-signal/) every hardcoded
 * "/cards/foo.jpg" would therefore resolve to the domain root and 404, while
 * the CSS-referenced images kept working. Route public asset paths through
 * here so they follow `base` in both dev and production.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}
