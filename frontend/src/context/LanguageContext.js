import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext();

const STORAGE_KEY = 'quizforge-lang';

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage?.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'si') return saved;
    } catch (e) { /* noop */ }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try { window.localStorage?.setItem(STORAGE_KEY, lang); } catch (e) { /* noop */ }
  }, [lang]);

  const toggleLanguage = () => setLang(l => (l === 'en' ? 'si' : 'en'));

  // t('section.key') walks the dictionary; if the resolved value is a
  // function, the remaining args are passed through to it (for interpolation).
  const t = (path, ...args) => {
    const dict = translations[lang] || translations.en;
    const parts = path.split('.');
    let node = dict;
    for (const p of parts) {
      node = node?.[p];
      if (node === undefined) break;
    }
    if (node === undefined) {
      // Fallback to English if a key is missing in the active language.
      let fallback = translations.en;
      for (const p of parts) fallback = fallback?.[p];
      node = fallback;
    }
    if (typeof node === 'function') return node(...args);
    return node ?? path;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t, isSinhala: lang === 'si' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
