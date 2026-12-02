import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig } from 'vitest/config';

const port = process.env.ORION_PORT ? Number(process.env.ORION_PORT) : 5173;

export default defineConfig({
  plugins: [svelte(), svelteTesting()],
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
