'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coffee, Compass, Languages, Moon, Sun, Users } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, locale, toggleLocale, openModal } = usePreferences();
  const t = MESSAGES[locale].nav;

  const isHome = pathname === '/';
  const isIssues = pathname.startsWith('/issues');
  const isSubmit = pathname.startsWith('/submit');

  const navLinks = [
    { href: '/', label: t.discover, active: isHome },
    { href: '/issues', label: t.issues, active: isIssues },
    { href: '/submit', label: t.submit, active: isSubmit },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 dark:border-white/[0.08] bg-[#F4F6F9]/85 dark:bg-[#0D1117]/85 backdrop-blur-md transition-colors">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors shrink-0"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 dark:border-white/[0.12] bg-white dark:bg-[#151B23] text-slate-900 dark:text-zinc-100">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span translate="no">OpenWeekly</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  item.active
                    ? 'bg-slate-900/[0.08] dark:bg-white/[0.09] text-slate-900 dark:text-zinc-100 font-medium'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {SITE_CONFIG.community.enabled && (
            <button
              type="button"
              onClick={() => openModal('community')}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.community}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openModal('sponsor')}
            aria-label={t.sponsor}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Coffee className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" aria-hidden="true" />
            <span className="hidden sm:inline">{t.sponsor}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.toggleLanguage}
            title={t.toggleLanguage}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span translate="no">{locale === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.toggleToLight : t.toggleToDark}
            title={theme === 'dark' ? t.toggleToLight : t.toggleToDark}
            className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile"
        className="md:hidden border-t border-zinc-200/80 dark:border-white/[0.06] px-4 py-1.5 flex items-center gap-1 overflow-x-auto"
      >
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap transition-colors ${
              item.active
                ? 'bg-slate-900/[0.08] dark:bg-white/[0.09] text-slate-900 dark:text-zinc-100 font-medium'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
