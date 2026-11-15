import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    
    include: ['src/**/*.test.{ts,tsx,js,jsx}'],
    setupFiles: ['./vitest.setup.ts'],
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        '.next/**',
        '**/*.test.{ts,tsx,js,jsx}',
        '**/*.config.*',
        'vitest.setup.ts',
      ],
    },
    alias: {
      '@imagekit/next': path.resolve(import.meta.dirname, './node_modules/@imagekit/next/dist/client/index-esm.js'),
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
