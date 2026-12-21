import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'apps/learner-mobile/src/**/*.test.tsx'],
  },
});
