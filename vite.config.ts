/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, runnerImport, type Plugin } from 'vite'

/** Escribe texto real en el HTML al compilar: muchos robots no ejecutan JavaScript. */
const entrada = (): Plugin => ({
  name: 'entrada',
  apply: 'build',
  async transformIndexHtml(html) {
    const { module } = await runnerImport<{ html: string }>('./src/prerender.tsx', { configFile: false, logLevel: 'error' })
    return html.replace('<!--entrada-->', () => module.html)
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), entrada()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
