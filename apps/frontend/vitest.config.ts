import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.stories.tsx',
        'src/main.tsx',
        'src/App.tsx',
        'src/**/index.ts',
        'src/services/fallback-translations*.ts',
        'src/constants/icons/locations/**',
        'src/hooks/useTranslation.tsx',
        'src/services/i18n.ts',
        'src/utils/cookie.ts',
      ],
    },
  },
});
