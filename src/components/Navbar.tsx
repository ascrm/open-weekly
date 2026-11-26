'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coffee, Compass, Languages, Moon, Sun, Users } from 'lucide-react';
import { MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, locale, toggleLocale, openModal } = usePreferences();
  const t = MESSAGES[locale].nav;

  const isHome = pathname === '/';
  const isRankings = pathname.startsWith('/rankings');
  const isIssues = pathname.startsWith('/issues');
  const isSubmit = pathname.startsWith('/submit');

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-white/[0.10] bg-white/80 dark:bg-[#13161C]/85 backdrop-blur-md transition-colors">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-[#1B1F27] text-zinc-900 dark:text-zinc-100">
              <Compass className="h-4 w-4" />
            </span>
            <span>OpenWeekly</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                isHome
                  ? 'bg-zinc-900/[0.08] dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.04]'
              }`}
            >
              {t.discover}
            </Link>
            <Link
              href="/rankings"
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                isRankings
                  ? 'bg-zinc-900/[0.08] dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.04]'
              }`}
            >
              {t.rankings}
            </Link>
            <Link
              href="/issues"
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                isIssues
                  ? 'bg-zinc-900/[0.08] dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.04]'
              }`}
            >
              {t.issues}
            </Link>
            <Link
              href="/submit"
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                isSubmit
                  ? 'bg-zinc-900/[0.08] dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.04]'
              }`}
            >
              {t.submit}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openModal('community')}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Users className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.community}</span>
          </button>

          <button
            type="button"
            onClick={() => openModal('sponsor')}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Coffee className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <span className="hidden sm:inline">{t.sponsor}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.toggleLanguage}
            title={t.toggleLanguage}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{locale === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.toggleToLight : t.toggleToDark}
            title={theme === 'dark' ? t.toggleToLight : t.toggleToDark}
            className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
