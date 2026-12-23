import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://0x2p.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
})
