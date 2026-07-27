import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves a project site from /<repo>/, not from the domain root,
// so the built asset URLs need that prefix. Dev keeps '/' so `npm run dev`
// behaves normally. Anything reading BASE_URL (see src/assets.ts) follows this
// automatically — hardcoding '/limn-signal/' anywhere would break local dev.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/limn-signal/' : '/',
  plugins: [react()]
}));
