import { defineConfig } from 'vite';
import { destroyerMp } from './server/mp-server.js';

export default defineConfig({
  // The production build is opened from file:// inside Electron portable app.
  // Relative URLs keep bundled assets resolvable from dist/index.html.
  base: './',
  // Friend match room (WebSocket /mp) lives inside npm run dev / npm run preview.
  plugins: [destroyerMp()],
});
