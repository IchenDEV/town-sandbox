/**
 * Internationalization (i18n) Module
 * Provides translation utilities for the application
 */

import fs from 'fs';
import path from 'path';

// Supported languages
export type Language = 'en' | 'zh';

// Default language
const DEFAULT_LANGUAGE: Language = 'en';

// Cache for loaded translations
const translationsCache = new Map<Language, Record<string, unknown>>();

// Get language from environment or accept header
export function getLanguageFromRequest(acceptLanguage?: string): Language {
  // First check environment variable
  const envLang = process.env.DEFAULT_LANGUAGE as Language;
  if (envLang && ['en', 'zh'].includes(envLang)) {
    return envLang;
  }

  // Then check Accept-Language header
  if (acceptLanguage) {
    if (acceptLanguage.includes('zh')) return 'zh';
    if (acceptLanguage.includes('en')) return 'en';
  }

  return DEFAULT_LANGUAGE;
}

// Get current language from environment
export function getCurrentLanguage(): Language {
  const envLang = process.env.DEFAULT_LANGUAGE as Language;
  if (envLang && ['en', 'zh'].includes(envLang)) {
    return envLang;
  }
  return DEFAULT_LANGUAGE;
}

// Load translations from JSON file
function loadTranslations(lang: Language): Record<string, unknown> {
  if (translationsCache.has(lang)) {
    return translationsCache.get(lang)!;
  }

  try {
    const localesPath = path.join(__dirname, 'locales', `${lang}.json`);
    const content = fs.readFileSync(localesPath, 'utf-8');
    const translations = JSON.parse(content);
    translationsCache.set(lang, translations);
    return translations;
  } catch (error) {
    console.error(`Failed to load translations for ${lang}:`, error);
    // Fallback to English
    if (lang !== DEFAULT_LANGUAGE) {
      return loadTranslations(DEFAULT_LANGUAGE);
    }
    return {};
  }
}

// Get nested value from object using dot notation
function getNestedValue(obj: Record<string, unknown>, key: string): string | undefined {
  const keys = key.split('.');
  let current: unknown = obj;

  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = (current as Record<string, unknown>)[k];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
}

// Translate a key
export function t(key: string, lang?: Language): string {
  const language = lang || getCurrentLanguage();
  const translations = loadTranslations(language);
  const result = getNestedValue(translations, key);

  if (result === undefined) {
    // Fallback to English if key not found
    if (language !== DEFAULT_LANGUAGE) {
      const fallbackTranslations = loadTranslations(DEFAULT_LANGUAGE);
      const fallbackResult = getNestedValue(fallbackTranslations, key);
      if (fallbackResult !== undefined) {
        return fallbackResult;
      }
    }
    // Return key if not found in any language
    return key;
  }

  return result;
}

// Translate with parameters
export function tf(key: string, params: Record<string, string | number>, lang?: Language): string {
  let result = t(key, lang);

  for (const [paramKey, paramValue] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
  }

  return result;
}

// Get all translations for a language
export function getTranslations(lang?: Language): Record<string, unknown> {
  return loadTranslations(lang || getCurrentLanguage());
}

// Get all available languages
export function getAvailableLanguages(): Language[] {
  return ['en', 'zh'];
}

// Re-export for convenience
export default { t, tf, getTranslations, getCurrentLanguage, getAvailableLanguages, getLanguageFromRequest };
