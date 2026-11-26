'use client';

import { MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';

export function Footer() {
  const { locale, openModal } = usePreferences();
  const t = MESSAGES[locale].footer;

  return (
    <footer className="border-t border-zinc-200 dark:border-white/[0.10] py-6 text-xs text-zinc-500">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span>{t.brand}</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => openModal('community')}
            className="cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            {t.community}
          </button>
          <button
            type="button"
            onClick={() => openModal('sponsor')}
            className="cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            {t.sponsor}
          </button>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">|</span>
          <span>{t.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
