'use client';

import { useMemo, useState } from 'react';
import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react';
import { CATEGORY_LABELS, MESSAGES } from '@/lib/i18n';
import { CATEGORIES, type Category, type IssueProject, type Project } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { ProjectCard } from './ProjectCard';

export interface ExplorerItem {
  project: Project;
  snapshot?: IssueProject;
}

interface ProjectExplorerProps {
  items: ExplorerItem[];
  showSort?: boolean;
  issueOverride?: {
    issueKey: string;
    issueTitle: string;
    publishedDate: string;
  };
}

const PAGE_SIZE = 24;

export function ProjectExplorer({
  items,
  showSort = true,
  issueOverride,
}: ProjectExplorerProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].explorer;

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'全部' | Category>('全部');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const categoryCounts = useMemo(() => {
    const counts = new Map<Category, number>();
    for (const cat of CATEGORIES) {
      counts.set(cat, 0);
    }
    for (const item of items) {
      counts.set(item.project.category, (counts.get(item.project.category) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matched = items.filter(({ project, snapshot }) => {
      if (selectedCategory !== '全部' && project.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const desc = (snapshot?.summarySnapshot ?? project.description).toLowerCase();
      const descZh = (
        snapshot?.summarySnapshotZh ??
        project.descriptionZh ??
        ''
      ).toLowerCase();
      return (
        project.name.toLowerCase().includes(normalizedQuery) ||
        project.owner.toLowerCase().includes(normalizedQuery) ||
        project.repoFullName.includes(normalizedQuery) ||
        desc.includes(normalizedQuery) ||
        descZh.includes(normalizedQuery)
      );
    });

    if (!showSort) {
      return matched;
    }

    return [...matched].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return (
          a.project.firstCollectedAt.localeCompare(b.project.firstCollectedAt) ||
          a.project.name.localeCompare(b.project.name)
        );
      }
      return (
        b.project.lastCollectedAt.localeCompare(a.project.lastCollectedAt) ||
        (b.project.weeklyStars ?? 0) - (a.project.weeklyStars ?? 0) ||
        a.project.name.localeCompare(b.project.name)
      );
    });
  }, [items, query, selectedCategory, sortOrder, showSort]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters = query.trim() !== '' || selectedCategory !== '全部';

  function handleReset() {
    setQuery('');
    setSelectedCategory('全部');
    setPage(1);
  }

  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] pl-10 pr-9 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
                aria-label={t.clearSearch}
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {showSort && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                <ArrowUpDown className="h-3.5 w-3.5" />
                {t.sortLabel}
              </span>
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as 'newest' | 'oldest');
                  setPage(1);
                }}
                aria-label={t.sortAria}
                className="cursor-pointer rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              >
                <option value="newest">{t.sortNewest}</option>
                <option value="oldest">{t.sortOldest}</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('全部');
              setPage(1);
            }}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === '全部'
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
            }`}
          >
            <span>{t.allCategories}</span>
            <span className="font-mono text-[11px] opacity-70">{items.length}</span>
          </button>

          {CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setPage(1);
                }}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-zinc-300 dark:hover:text-white dark:hover:border-white/20'
                }`}
              >
                <span>{CATEGORY_LABELS[locale][category]}</span>
                <span className="font-mono text-[11px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          {t.totalPrefix ? `${t.totalPrefix} ` : ''}
          <strong className="font-mono text-zinc-700 dark:text-zinc-200">
            {filteredItems.length}
          </strong>{' '}
          {t.totalSuffix}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            {t.resetFilters}
          </button>
        )}
      </div>

      {paginatedItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] bg-white/60 dark:bg-[#1B1F27]/70 py-16 px-4 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.emptyTitle}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.12] bg-zinc-100 dark:bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.12] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedItems.map(({ project, snapshot }) => (
            <ProjectCard
              key={
                issueOverride
                  ? `${issueOverride.issueKey}-${project.repoFullName}`
                  : project.repoFullName
              }
              project={project}
              rank={snapshot?.rank}
              issueLinkOverride={
                issueOverride
                  ? {
                      issueKey: issueOverride.issueKey,
                      issueTitle: issueOverride.issueTitle,
                    }
                  : undefined
              }
              descriptionOverride={snapshot?.summarySnapshot}
              descriptionZhOverride={snapshot?.summarySnapshotZh}
              starsOverride={snapshot?.starsText}
              weeklyStarsOverride={snapshot?.weeklyStars}
              collectedAtOverride={issueOverride?.publishedDate}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pt-4 flex items-center justify-center gap-3 text-xs">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-3 py-1.5 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {t.prevPage}
          </button>
          <span className="font-mono text-zinc-500 dark:text-zinc-400">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-3 py-1.5 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {t.nextPage}
          </button>
        </div>
      )}
    </section>
  );
}
