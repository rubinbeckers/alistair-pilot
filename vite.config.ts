import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

const port = process.env.ALISTAIR_PORT ? Number(process.env.ALISTAIR_PORT) : 5173;

export default defineConfig({
  plugins: [svelte()],
  server: {
    port,
    strictPort: true,
    // design.css lives outside src/
    fs: { allow: ['.'] },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
