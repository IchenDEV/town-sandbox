import { router, publicProcedure } from '../init';
import { t, getTranslations, getAvailableLanguages, getCurrentLanguage, type Language } from '../../utils/i18n';

export const i18nRouter = router({
  // Get all translations for a language
  getTranslations: publicProcedure
    .input(
      // Using a simple input object instead of zod for now
      (val: unknown) => {
        if (typeof val === 'object' && val !== null && 'lang' in val) {
          const lang = (val as { lang: string }).lang;
          if (['en', 'zh'].includes(lang)) return lang as Language;
        }
        return undefined;
      }
    )
    .query(({ input }) => {
      const lang = input as Language | undefined;
      return {
        translations: getTranslations(lang),
        language: lang || getCurrentLanguage(),
        availableLanguages: getAvailableLanguages(),
      };
    }),

  // Get current language
  getLanguage: publicProcedure.query(() => {
    return {
      language: getCurrentLanguage(),
      availableLanguages: getAvailableLanguages(),
    };
  }),

  // Translate a single key (for quick lookups)
  translate: publicProcedure
    .input(
      (val: unknown) => {
        if (typeof val === 'object' && val !== null && 'key' in val) {
          return val as { key: string; lang?: string };
        }
        return undefined;
      }
    )
    .query(({ input }) => {
      const { key, lang } = input as { key: string; lang?: string };
      return {
        translation: t(key, lang as Language | undefined),
      };
    }),
});
