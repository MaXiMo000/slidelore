import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: process.env.SLIDELORE_URL ?? 'https://slidelore.com',
  integrations: [sitemap()],
  // The dev toolbar overlaps slides in local previews and QA screenshots.
  devToolbar: { enabled: false },
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: {
    server: {
      fs: { allow: ['../..'] },
      // In development the API runs locally (node apps/worker/src/dev.ts); in production it shares the domain.
      proxy: { '/v1': 'http://localhost:8787', '/mcp': 'http://localhost:8787', '/openapi.json': 'http://localhost:8787' },
    },
  },
})
