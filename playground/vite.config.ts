import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/beautiful-mermaid-cli/',
  build: { outDir: 'dist' }
})
