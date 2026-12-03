import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };

  // In production the site and the API live on different domains, so the API
  // address must be baked in at build time. Fail loudly instead of shipping a
  // site whose bookings silently fail.
  if (command === 'build' && mode === 'production' && !env.VITE_API_URL) {
    throw new Error(
      'VITE_API_URL is not set. Add it in Vercel → Settings → Environment Variables ' +
        '(e.g. https://redmann-api.vercel.app), then redeploy.'
    );
  }

  const API = env.VITE_API_PROXY || 'http://localhost:5050';
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: { '/api': API, '/uploads': API, '/sitemap.xml': API },
    },
    build: { sourcemap: false },
  };
});
