import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import {
  getLanguageFromRequest,
  getCurrentLanguage,
  t,
  tf,
  getAvailableLanguages,
  getTranslations,
} from '../../src/utils/i18n';

describe('i18n', () => {
  const origEnv = process.env.DEFAULT_LANGUAGE;

  afterEach(() => {
    if (origEnv === undefined) {
      delete process.env.DEFAULT_LANGUAGE;
    } else {
      process.env.DEFAULT_LANGUAGE = origEnv;
    }
  });

  describe('getLanguageFromRequest', () => {
    test('returns zh when accept-language contains zh', () => {
      delete process.env.DEFAULT_LANGUAGE;
      expect(getLanguageFromRequest('zh-CN,zh;q=0.9')).toBe('zh');
    });

    test('returns en when accept-language contains en', () => {
      delete process.env.DEFAULT_LANGUAGE;
      expect(getLanguageFromRequest('en-US,en;q=0.9')).toBe('en');
    });

    test('returns en (default) when accept-language is undefined', () => {
      delete process.env.DEFAULT_LANGUAGE;
      expect(getLanguageFromRequest(undefined)).toBe('en');
    });

    test('env var overrides accept-language header', () => {
      process.env.DEFAULT_LANGUAGE = 'zh';
      expect(getLanguageFromRequest('en-US')).toBe('zh');
    });
  });

  describe('getCurrentLanguage', () => {
    test('returns en by default', () => {
      delete process.env.DEFAULT_LANGUAGE;
      expect(getCurrentLanguage()).toBe('en');
    });

    test('returns env var value when set', () => {
      process.env.DEFAULT_LANGUAGE = 'zh';
      expect(getCurrentLanguage()).toBe('zh');
    });
  });

  describe('getAvailableLanguages', () => {
    test('returns en and zh', () => {
      expect(getAvailableLanguages()).toEqual(['en', 'zh']);
    });
  });

  describe('t', () => {
    test('returns the key itself when translation not found', () => {
      delete process.env.DEFAULT_LANGUAGE;
      // Since locales directory does not exist, all keys fall back to the key itself
      expect(t('nonexistent.key')).toBe('nonexistent.key');
    });
  });

  describe('tf', () => {
    test('replaces parameters in the result', () => {
      delete process.env.DEFAULT_LANGUAGE;
      // Without locale files, tf returns the key with params replaced
      // If key is 'hello.{name}', t returns 'hello.{name}', then tf replaces {name}
      const result = tf('greeting.{name}', { name: 'Alice' });
      // The key itself is returned, then {name} replaced
      expect(result).toContain('Alice');
    });
  });

  describe('getTranslations', () => {
    test('returns an object', () => {
      delete process.env.DEFAULT_LANGUAGE;
      const translations = getTranslations();
      expect(typeof translations).toBe('object');
    });
  });
});
