import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/assets/dashboard/' : '/',
  build: {
    outDir: '../assets/dashboard',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'dashboard.js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: (assetInfo) => {
          const names = assetInfo.names || (assetInfo.name ? [assetInfo.name] : [])
          if (names.some((name) => name.endsWith('.css'))) {
            return 'dashboard.css'
          }
          return 'assets/[name][extname]'
        },
      },
    },
  },
}))
