import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendRoot = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  root: resolve(frontendRoot, 'simulation-site'),
  base: './',
  plugins: [react()],
  server: {
    fs: {
      allow: [frontendRoot],
    },
  },
  build: {
    outDir: resolve(frontendRoot, 'dist-simulation'),
    emptyOutDir: true,
  },
})
