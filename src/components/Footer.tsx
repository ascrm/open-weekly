'use client';

import { Rss } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';

export function Footer() {
  const { locale, openModal } = usePreferences();
  const t = MESSAGES[locale].footer;

  return (
    <footer className="border-t border-zinc-200/90 dark:border-white/[0.08] py-6 text-xs text-slate-500 dark:text-zinc-500">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span translate="no">{t.brand}</span>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {SITE_CONFIG.community.enabled && (
            <button
              type="button"
              onClick={() => openModal('community')}
              className="cursor-pointer hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
            >
              {t.community}
            </button>
          )}
          <button
            type="button"
            onClick={() => openModal('sponsor')}
            className="cursor-pointer hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
          >
            {t.sponsor}
          </button>
          <button
            type="button"
            onClick={() => openModal('rss')}
            className="cursor-pointer inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
          >
            <Rss className="h-3 w-3 text-orange-500 dark:text-orange-400" aria-hidden="true" />
            {t.rss}
          </button>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700" aria-hidden="true">
            |
          </span>
          <span>{t.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
