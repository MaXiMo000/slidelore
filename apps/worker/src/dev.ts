// Runs the Worker on Node for local development, with decks kept in memory.
// Usage: node apps/worker/src/dev.ts  (the site's dev server forwards /v1 and /mcp here)
import { createServer } from 'node:http'
import worker, { type Env } from './index.ts'

const PORT = Number(process.env.PORT ?? 8787)
const decks = new Map<string, string>()
const env: Env = {
  SITE_URL: process.env.SITE_URL ?? 'http://localhost:4330',
  DECKS: {
    head: async (k) => (decks.has(k) ? {} : null),
    get: async (k) => (decks.has(k) ? { text: async () => decks.get(k)! } : null),
    put: async (k, v) => { decks.set(k, v) },
  },
}

createServer(async (req, res) => {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(c as Buffer)
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks)
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
  const r = await worker.fetch(new Request(`http://localhost:${PORT}${req.url}`, { method: req.method, headers, body }), env)
  res.writeHead(r.status, Object.fromEntries(r.headers))
  res.end(Buffer.from(await r.arrayBuffer()))
}).listen(PORT, () => console.log(`Slidelore API on http://localhost:${PORT}`))
