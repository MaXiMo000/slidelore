/** The path the site is served under: "" on a domain's root, "/slidelore" on GitHub Pages. */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** A site path under the base, e.g. to('/library') → '/slidelore/library'. */
export const to = (path: string) => `${BASE}${path}`
