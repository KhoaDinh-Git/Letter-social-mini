import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Khi deploy GitHub Pages, workflow sẽ đặt GITHUB_PAGES=true.
// Nếu repository đổi tên, sửa '/letter-social/' cho khớp tên repository mới.
const base = process.env.GITHUB_PAGES === 'true' ? '/Letter-social-mini/' : '/';

export default defineConfig({
  plugins: [react()],
  base,
});
