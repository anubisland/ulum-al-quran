import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base نسبي ليعمل التطبيق تحت أي مسار في GitHub Pages
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
