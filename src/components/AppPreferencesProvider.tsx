'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Locale } from '@/lib/i18n';

export type Theme = 'dark' | 'light';
export type ModalKind = 'community' | 'sponsor' | 'rss' | null;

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

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: Locale = prev === 'zh' ? 'en' : 'zh';
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
      return next;
    });
  }, []);

  const openModal = useCallback((modal: Exclude<ModalKind, null>) => {
    setActiveModal(modal);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      locale,
      toggleLocale,
      activeModal,
      openModal,
      closeModal,
    }),
    [theme, toggleTheme, locale, toggleLocale, activeModal, openModal, closeModal]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(AppPreferencesContext);
}
