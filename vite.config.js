import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages repository path (must match the repository name exactly).
// Local development continues to use the root path.
const base = process.env.GITHUB_PAGES === 'true' ? '/Letter-social-mini/' : '/';

export default defineConfig({
  plugins: [react()],
  base,
});
