import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Global mock for useTranslation hook - t(key) returns the key itself
vi.mock('../src/hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
  useTranslation: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
}));

// Global mock for i18n service
vi.mock('../src/services/i18n', () => ({
  t: (key: string, _params?: Record<string, string | number>) => key,
  initI18n: vi.fn().mockResolvedValue(undefined),
  getLanguage: () => 'en',
  setLanguage: vi.fn().mockResolvedValue(undefined),
  getAvailableLanguages: () => ['en', 'zh'],
  getTranslations: () => ({}),
  default: {
    t: (key: string) => key,
    initI18n: vi.fn().mockResolvedValue(undefined),
    getLanguage: () => 'en',
    setLanguage: vi.fn().mockResolvedValue(undefined),
    getAvailableLanguages: () => ['en', 'zh'],
    getTranslations: () => ({}),
  },
}));

// Global mock for cookie utils (used by Header and other auth components)
vi.mock('../src/utils/cookie', () => ({
  getAuth: () => ({ user: null, token: null }),
  setCookie: vi.fn(),
  getCookie: vi.fn().mockReturnValue(null),
  deleteCookie: vi.fn(),
  removeCookie: vi.fn(),
}));

// Note: services/api is NOT globally mocked here. Tests that need it
// should provide their own vi.mock('../../src/services/api', ...) calls.
// This avoids conflicts with api.test.ts which needs the real module.
