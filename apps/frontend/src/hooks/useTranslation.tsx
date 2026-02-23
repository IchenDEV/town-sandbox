/**
 * i18n React Hook
 * Provides translation functionality in React components
 */

import { useState, useEffect, useCallback } from 'react';
import { t as translate, initI18n, getLanguage, setLanguage, getAvailableLanguages, type Language } from '../services/i18n';

export { type Language };

// Initialize i18n on app start
initI18n().catch(console.error);

// Hook for translation
export function useTranslation() {
  const [, setUpdate] = useState(0);

  // Force re-render when language changes
  const forceUpdate = useCallback(() => {
    setUpdate((prev) => prev + 1);
  }, []);

  useEffect(() => {
    // Listen for language changes (storage event for cross-tab, languagechange for same-tab)
    const handleChange = () => {
      forceUpdate();
    };

    window.addEventListener('storage', handleChange);
    window.addEventListener('languagechange', handleChange);
    return () => {
      window.removeEventListener('storage', handleChange);
      window.removeEventListener('languagechange', handleChange);
    };
  }, [forceUpdate]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return translate(key, params);
    },
    []
  );

  const language = getLanguage();

  return {
    t,
    language,
    setLanguage,
    availableLanguages: getAvailableLanguages(),
  };
}

// Component wrapper for translation
import React from 'react';

interface TranslateProps {
  children: string;
  params?: Record<string, string | number>;
}

export const Translate: React.FC<TranslateProps> = ({ children, params }) => {
  const { t } = useTranslation();
  return <>{t(children, params)}</>;
};

export default useTranslation;
