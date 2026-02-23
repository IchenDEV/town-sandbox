import { trpc } from './trpc';
import { embeddedTranslationsEn, embeddedTranslations } from './fallback-translations';

export type Language = 'en' | 'zh';

const DEFAULT_LANGUAGE: Language = 'en';

let translationsCache: Record<string, unknown> = {};
let currentLanguage: Language = DEFAULT_LANGUAGE;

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

export async function initI18n(language?: Language): Promise<void> {
  const lang = language || getLanguage();

  try {
    const result = await trpc.i18n.getTranslations.query({ lang } as any);
    if (result?.translations) {
      translationsCache = result.translations as Record<string, unknown>;
      currentLanguage = result.language as Language;
      localStorage.setItem('language', currentLanguage);
    }
  } catch (error) {
    console.warn('Failed to fetch translations from backend, using embedded fallback');
  }
}

export function getLanguage(): Language {
  const stored = localStorage.getItem('language') as Language | null;
  if (stored && ['en', 'zh'].includes(stored)) {
    return stored;
  }

  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('zh')) return 'zh';

  return DEFAULT_LANGUAGE;
}

export async function setLanguage(language: Language): Promise<void> {
  currentLanguage = language;
  localStorage.setItem('language', language);

  try {
    const result = await trpc.i18n.getTranslations.query({ lang: language } as any);
    if (result?.translations) {
      translationsCache = result.translations as Record<string, unknown>;
    }
  } catch (error) {
    console.warn('Failed to fetch translations for', language);
  }

  window.dispatchEvent(new Event('languagechange'));
}

export function t(key: string, params?: Record<string, string | number>): string {
  let result = getNestedValue(translationsCache, key);

  if (result === undefined) {
    result = getNestedValue(
      currentLanguage === 'zh' ? embeddedTranslations : embeddedTranslationsEn,
      key
    );
  }

  if (result === undefined) {
    console.warn(`Translation not found: ${key}`);
    return key;
  }

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
    }
  }

  return result;
}

export function getTranslations(): Record<string, unknown> {
  return translationsCache;
}

export function getAvailableLanguages(): Language[] {
  return ['en', 'zh'];
}

export default {
  t,
  initI18n,
  getLanguage,
  setLanguage,
  getTranslations,
  getAvailableLanguages,
};
