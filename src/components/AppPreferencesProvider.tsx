'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';

export type Theme = 'dark' | 'light';
export type ModalKind = 'community' | 'sponsor' | null;

interface AppPreferencesContextValue {
  theme: Theme;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  activeModal: ModalKind;
  openModal: (modal: Exclude<ModalKind, null>) => void;
  closeModal: () => void;
}

const THEME_STORAGE_KEY = 'openweekly-theme';
const LOCALE_STORAGE_KEY = 'openweekly-lang';

const AppPreferencesContext = createContext<AppPreferencesContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
  locale: 'zh',
  toggleLocale: () => {},
  activeModal: null,
  openModal: () => {},
  closeModal: () => {},
});

export function AppPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [locale, setLocale] = useState<Locale>('zh');
  const [activeModal, setActiveModal] = useState<ModalKind>(null);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      document.documentElement.classList.add('dark');
    }

    const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (savedLocale === 'en' || savedLocale === 'zh') {
      setLocale(savedLocale);
      document.documentElement.lang = savedLocale === 'en' ? 'en' : 'zh-CN';
    }
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }

  function toggleLocale() {
    setLocale((prev) => {
      const next: Locale = prev === 'zh' ? 'en' : 'zh';
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
      return next;
    });
  }

  function openModal(modal: Exclude<ModalKind, null>) {
    setActiveModal(modal);
  }

  function closeModal() {
    setActiveModal(null);
  }

  return (
    <AppPreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        locale,
        toggleLocale,
        activeModal,
        openModal,
        closeModal,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(AppPreferencesContext);
}
