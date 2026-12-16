import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: process.env.SLIDELORE_URL ?? 'https://slidelore.com',
  integrations: [sitemap()],
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: { server: { fs: { allow: ['../..'] } } },
})
