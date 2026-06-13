import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Split the big, rarely-changing libraries into their own chunks so
        // browsers can cache them across deploys instead of refetching the app.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // three + fiber are needed by the hero (above the fold); keep them
          // eager. drei is left out so it code-splits into the lazy 3D canopy.
          if (/[\\/]three[\\/]/.test(id) || /[\\/]@react-three[\\/]fiber[\\/]/.test(id)) return 'three';
          if (/[\\/](framer-motion|gsap|lenis)[\\/]/.test(id)) return 'motion';
        },
      },
    },
  },
})
