import type { APIRoute } from 'astro'
// Search engines and AI assistants are welcome: being found is the point of the library.
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
