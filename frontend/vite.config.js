import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import istanbul from 'vite-plugin-istanbul'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Adds window.__coverage__ counters, but only when VITE_COVERAGE=true
    // (used by `npm run test:coverage`). Normal dev and prod builds are untouched.
    istanbul({
      include: 'src/*',
      exclude: ['node_modules', 'features/'],
      extension: ['.js', '.jsx'],
      requireEnv: true,
    }),
  ],
  server: {
    host: true,
    hmr: { host: 'localhost' },
    watch: { usePolling: true },
  },
})
