'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Code2,
  Flame,
  GitFork,
  Sparkles,
  Star,
  TrendingUp,
  User,
} from 'lucide-react';
import { CATEGORY_LABELS, MESSAGES } from '@/lib/i18n';
import type { RankedProject, RankingsData } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { CategoryBadge } from './CategoryBadge';

type BoardTab = 'darkHorses' | 'languages' | 'aiPicks';
type AiSubFilter = 'all' | 'AI Agent' | 'AI';

export function RankingsView({ rankings }: { rankings: RankingsData | null }) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].rankings;
  const cardText = MESSAGES[locale].card;

  const [activeTab, setActiveTab] = useState<BoardTab>('darkHorses');
  const [selectedLang, setSelectedLang] = useState<string>(
    rankings?.languages[0]?.language ?? ''
  );
  const [aiFilter, setAiFilter] = useState<AiSubFilter>('all');

  if (!rankings) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.subtitle}</p>
        </div>
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] bg-white/60 dark:bg-[#1B1F27]/70 py-16 px-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t.empty}
        </div>
      </div>
    );
  }

  const activeLanguageGroup =
    rankings.languages.find((g) => g.language === selectedLang) ??
    rankings.languages[0] ??
    null;

  const aiAgentCount = rankings.aiPicks.filter(
    (item) => item.category === 'AI Agent'
  ).length;
  const aiGeneralCount = rankings.aiPicks.filter(
    (item) => item.category === 'AI'
  ).length;

  let displayedItems: RankedProject[] = [];
  if (activeTab === 'darkHorses') {
    displayedItems = rankings.darkHorses;
  } else if (activeTab === 'languages') {
    displayedItems = activeLanguageGroup?.items ?? [];
  } else {
    displayedItems =
      aiFilter === 'all'
        ? rankings.aiPicks
        : rankings.aiPicks.filter((item) => item.category === aiFilter);
  }

  const boardDescription =
    activeTab === 'darkHorses'
      ? t.descDarkHorses
      : activeTab === 'languages'
        ? t.descLanguages
        : t.descAiPicks;

  return (
    <div className="space-y-7">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t.title}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-300 shrink-0 self-start md:self-auto">
          <Calendar className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          <span>{t.updatedAt}</span>
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
            {rankings.snapshotDate}
          </span>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 dark:border-white/[0.10] pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('darkHorses')}
            className={`cursor-pointer inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'darkHorses'
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
            }`}
          >
            <Flame className="h-4 w-4" />
            <span>{t.tabDarkHorses}</span>
            <span className="font-mono text-xs opacity-75">
              {rankings.darkHorses.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('languages')}
            className={`cursor-pointer inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'languages'
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
            }`}
          >
            <Code2 className="h-4 w-4" />
            <span>{t.tabLanguages}</span>
            <span className="font-mono text-xs opacity-75">
              {rankings.languages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('aiPicks')}
            className={`cursor-pointer inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'aiPicks'
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>{t.tabAiPicks}</span>
            <span className="font-mono text-xs opacity-75">
              {rankings.aiPicks.length}
            </span>
          </button>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {boardDescription}
        </p>

        {activeTab === 'languages' && rankings.languages.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {rankings.languages.map((group) => {
              const active = activeLanguageGroup?.language === group.language;
              return (
                <button
                  key={group.language}
                  type="button"
                  onClick={() => setSelectedLang(group.language)}
                  className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
                  }`}
                >
                  <span>{group.language}</span>
                  <span className="font-mono text-[11px] opacity-70">
                    {group.totalCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'aiPicks' && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: t.allAi, count: rankings.aiPicks.length },
                {
                  key: 'AI Agent',
                  label: CATEGORY_LABELS[locale]['AI Agent'],
                  count: aiAgentCount,
                },
                {
                  key: 'AI',
                  label: CATEGORY_LABELS[locale].AI,
                  count: aiGeneralCount,
                },
              ] as const
            ).map((opt) => {
              const active = aiFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setAiFilter(opt.key)}
                  className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="font-mono text-[11px] opacity-70">
                    {opt.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedItems.map((item, idx) => {
          const displayRank = activeTab === 'aiPicks' ? idx + 1 : item.rank;
          const displayDescription =
            locale === 'zh'
              ? item.descriptionZh || item.description
              : item.description;

          return (
            <article
              key={`${activeTab}-${item.repoFullName}`}
              className="group flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] p-5 hover:border-zinc-300 dark:hover:border-white/20 hover:bg-zinc-50/70 dark:hover:bg-[#222732] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center rounded bg-zinc-100 dark:bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-200 shrink-0">
                        #{displayRank}
                      </span>
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
                        title={item.githubUrl}
                      >
                        {item.name}
                      </a>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      <User className="h-3 w-3 shrink-0" />
                      <span className="truncate">{item.owner}</span>
                    </p>
                  </div>

                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${cardText.visitRepoPrefix} ${item.repoFullName} ${cardText.visitRepoSuffix}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-white/[0.04] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <CategoryBadge category={item.category} />
                  {item.language && (
                    <span className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {item.language}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-3 text-sm leading-relaxed line-clamp-3 ${
                    displayDescription
                      ? 'text-zinc-600 dark:text-zinc-300'
                      : 'text-zinc-400 dark:text-zinc-500 italic'
                  }`}
                >
                  {displayDescription || cardText.noDescription}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-zinc-100 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center gap-3 font-mono">
                  <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                    <Star className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400/90" />
                    {item.starsText}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400"
                    title={t.forksLabel}
                  >
                    <GitFork className="h-3.5 w-3.5" />
                    {item.forks >= 1000
                      ? `${(item.forks / 1000).toFixed(1).replace(/\.0$/, '')}k`
                      : item.forks}
                  </span>
                  {item.weeklyStars != null && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400/90">
                      <TrendingUp className="h-3.5 w-3.5" />+{item.weeklyStars}
                    </span>
                  )}
                </div>

                {item.createdAt && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500 ml-auto">
                    <Calendar className="h-3 w-3" />
                    {t.createdPrefix} {item.createdAt}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
