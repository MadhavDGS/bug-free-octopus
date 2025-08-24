import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      process: "process/browser",
      stream: "stream-browserify",
      zlib: "browserify-zlib",
      util: 'util',
    },
  },
  optimizeDeps: {
    exclude: ['motion-utils']
  },
  build: {
    rollupOptions: {
      external: (id) => {
        if (id.includes('globalThis-config.mjs')) {
          return true
        }
        return false
      }
    }
  }
})
