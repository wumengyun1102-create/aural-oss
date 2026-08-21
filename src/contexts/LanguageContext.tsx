'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type LanguageContextType = {
  isZh: boolean;
  toggleLanguage: () => void;
  setLanguage: (lang: 'zh' | 'en') => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [isZh, setIsZh] = useState(true);

  const toggleLanguage = () => {
    setIsZh((prev) => !prev);
  };

  const setLanguage = (lang: 'zh' | 'en') => {
    setIsZh(lang === 'zh');
  };

  return (
    <LanguageContext.Provider value={{ isZh, toggleLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
