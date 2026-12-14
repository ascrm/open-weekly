'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Flame, Layers, RotateCcw, Search, Star, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  MESSAGES,
  PROJECT_TYPE_LABELS,
  SUB_CATEGORY_LABELS,
} from '@/lib/i18n';
import {
  CATEGORIES,
  PROJECT_TYPES,
  SUB_CATEGORIES,
  type Category,
  type IssueProject,
  type ProjectType,
} from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { type CardProject, ProjectCard } from './ProjectCard';
import { SelectDropdown, type SelectOption } from './SelectDropdown';

export interface ExplorerItem {
  project: CardProject;
  snapshot?: IssueProject;
}

type BoardMode = 'growth' | 'stars';

interface ProjectExplorerProps {
  projects?: CardProject[];
  items?: ExplorerItem[];
  boardMode?: boolean;
  syncUrl?: boolean;
  issueOverride?: {
    issueKey: string;
    issueTitle: string;
    publishedDate: string;
  };
}

const PAGE_SIZE = 24;

export function ProjectExplorer({
  projects,
  items,
  boardMode = false,
  syncUrl = false,
  issueOverride,
}: ProjectExplorerProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].explorer;
  const sectionRef = useRef<HTMLElement>(null);
  const urlHydratedRef = useRef(false);

  const [board, setBoard] = useState<BoardMode>('growth');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedType, setSelectedType] = useState<'all' | ProjectType>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'全部' | Category>('全部');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!syncUrl) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const urlBoard = params.get('board');
    if (boardMode && (urlBoard === 'growth' || urlBoard === 'stars')) {
      setBoard(urlBoard);
    }

    const urlQuery = params.get('q');
    if (urlQuery) {
      setQuery(urlQuery);
    }

    const urlType = params.get('type');
    if (urlType === 'project' || urlType === 'collection') {
      setSelectedType(urlType);
    }

    const urlLang = params.get('lang');
    if (urlLang) {
      setSelectedLanguage(urlLang);
    }

    const urlCategory = params.get('category');
    if (urlCategory && (CATEGORIES as readonly string[]).includes(urlCategory)) {
      const cat = urlCategory as Category;
      setSelectedCategory(cat);

      const urlSub = params.get('sub');
      if (urlSub && SUB_CATEGORIES[cat].includes(urlSub)) {
        setSelectedSubCategory(urlSub);
      }
    }

    const urlPage = Number(params.get('page'));
    if (Number.isInteger(urlPage) && urlPage > 1) {
      setPage(urlPage);
    }

    urlHydratedRef.current = true;
  }, [syncUrl, boardMode]);

  useEffect(() => {
    if (!syncUrl || !urlHydratedRef.current) {
      return;
    }

    const params = new URLSearchParams();
    if (boardMode && board !== 'growth') {
      params.set('board', board);
    }
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      params.set('q', trimmedQuery);
    }
    if (selectedType !== 'all') {
      params.set('type', selectedType);
    }
    if (selectedLanguage !== 'all') {
      params.set('lang', selectedLanguage);
    }
    if (selectedCategory !== '全部') {
      params.set('category', selectedCategory);
      if (selectedSubCategory !== 'all') {
        params.set('sub', selectedSubCategory);
      }
    }
    if (page > 1) {
      params.set('page', String(page));
    }

    const search = params.toString();
    const nextUrl = search
      ? `${window.location.pathname}?${search}`
      : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [
    syncUrl,
    boardMode,
    board,
    query,
    selectedType,
    selectedLanguage,
    selectedCategory,
    selectedSubCategory,
    page,
  ]);

  const { growthList, starsList } = useMemo<{
    growthList: ExplorerItem[];
    starsList: ExplorerItem[];
  }>(() => {
    if (!boardMode || !projects) {
      return { growthList: [], starsList: [] };
    }
    const positiveGrowth = projects.filter(
      (item) => item.weeklyStars != null && item.weeklyStars > 0
    );
    const growthSource = positiveGrowth.length > 0 ? positiveGrowth : projects;

    const sortedGrowth: ExplorerItem[] = [...growthSource]
      .sort(
        (a, b) =>
          (b.weeklyStars ?? 0) - (a.weeklyStars ?? 0) ||
          (b.stars ?? 0) - (a.stars ?? 0)
      )
      .map((project) => ({ project }));

    const sortedStars: ExplorerItem[] = [...projects]
      .sort(
        (a, b) =>
          (b.stars ?? 0) - (a.stars ?? 0) || (b.forks ?? 0) - (a.forks ?? 0)
      )
      .map((project) => ({ project }));

    return { growthList: sortedGrowth, starsList: sortedStars };
  }, [boardMode, projects]);

  const activeSourceItems = useMemo<ExplorerItem[]>(() => {
    if (boardMode) {
      return board === 'growth' ? growthList : starsList;
    }
    return items ?? [];
  }, [boardMode, board, growthList, starsList, items]);

  const projectTypeOptions = useMemo<SelectOption[]>(() => {
    return [
      { value: 'all', label: t.allProjectTypes },
      ...PROJECT_TYPES.map((typeKey) => ({
        value: typeKey,
        label: PROJECT_TYPE_LABELS[locale][typeKey],
      })),
    ];
  }, [locale, t.allProjectTypes]);

  const languageOptions = useMemo<SelectOption[]>(() => {
    const counts = new Map<string, number>();
    for (const { project } of activeSourceItems) {
      if (project.language) {
        counts.set(project.language, (counts.get(project.language) ?? 0) + 1);
      }
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([lang, count]) => ({ value: lang, label: lang, count }));

    return [{ value: 'all', label: t.allLanguages }, ...sorted];
  }, [activeSourceItems, t.allLanguages]);

  const preCategoryItems = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    return activeSourceItems.filter(({ project, snapshot }) => {
      const pType: ProjectType = project.projectType ?? 'project';
      if (selectedType !== 'all' && pType !== selectedType) {
        return false;
      }
      if (selectedLanguage !== 'all' && project.language !== selectedLanguage) {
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
  }, [activeSourceItems, deferredQuery, selectedType, selectedLanguage]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<Category, number>();
    for (const cat of CATEGORIES) {
      counts.set(cat, 0);
    }
    for (const { project } of preCategoryItems) {
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
    }
    return counts;
  }, [preCategoryItems]);

  const subCategoryOptions = useMemo(() => {
    if (selectedCategory === '全部') {
      return [];
    }
    const definedSubs = SUB_CATEGORIES[selectedCategory];
    if (!definedSubs || definedSubs.length === 0) {
      return [];
    }
    const counts = new Map<string, number>();
    for (const { project } of preCategoryItems) {
      if (project.category === selectedCategory && project.subCategory) {
        counts.set(project.subCategory, (counts.get(project.subCategory) ?? 0) + 1);
      }
    }
    return definedSubs
      .map((sub) => ({ sub, count: counts.get(sub) ?? 0 }))
      .filter((item) => item.count > 0);
  }, [preCategoryItems, selectedCategory]);

  const filteredItems = useMemo(() => {
    return preCategoryItems.filter(({ project }) => {
      if (selectedCategory !== '全部' && project.category !== selectedCategory) {
        return false;
      }
      if (
        selectedCategory !== '全部' &&
        selectedSubCategory !== 'all' &&
        project.subCategory !== selectedSubCategory
      ) {
        return false;
      }
      return true;
    });
  }, [preCategoryItems, selectedCategory, selectedSubCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters =
    query.trim() !== '' ||
    selectedType !== 'all' ||
    selectedLanguage !== 'all' ||
    selectedCategory !== '全部';

  function handleReset() {
    setQuery('');
    setSelectedType('all');
    setSelectedLanguage('all');
    setSelectedCategory('全部');
    setSelectedSubCategory('all');
    setPage(1);
  }

  function handleBoardChange(nextBoard: BoardMode) {
    setBoard(nextBoard);
    setSelectedLanguage('all');
    setSelectedSubCategory('all');
    setPage(1);
  }

  function handleCategoryChange(nextCategory: '全部' | Category) {
    setSelectedCategory(nextCategory);
    setSelectedSubCategory('all');
    setPage(1);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section ref={sectionRef} className="space-y-4">
      {boardMode ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/90 dark:border-white/[0.08] pb-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Leaderboard"
              className="inline-flex rounded-lg bg-zinc-200/75 dark:bg-white/[0.06] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={board === 'growth'}
                onClick={() => handleBoardChange('growth')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  board === 'growth'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#151B23] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.boardGrowth}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-65">
                  {growthList.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={board === 'stars'}
                onClick={() => handleBoardChange('stars')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  board === 'stars'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#151B23] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.boardStars}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-65">
                  {starsList.length}
                </span>
              </button>
            </div>

            <p className="hidden lg:block text-xs text-slate-500 dark:text-zinc-400">
              {board === 'growth' ? t.boardGrowthDesc : t.boardStarsDesc}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
            <span aria-live="polite">
              {t.totalPrefix ? `${t.totalPrefix} ` : ''}
              <strong className="font-mono tabular-nums text-slate-800 dark:text-zinc-200">
                {filteredItems.length}
              </strong>{' '}
              {t.totalSuffix}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {t.resetFilters}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
          <span aria-live="polite">
            {t.totalPrefix ? `${t.totalPrefix} ` : ''}
            <strong className="font-mono tabular-nums text-slate-800 dark:text-zinc-200">
              {filteredItems.length}
            </strong>{' '}
            {t.totalSuffix}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              {t.resetFilters}
            </button>
          )}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              autoComplete="off"
              aria-label={t.searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-400 dark:focus:border-white/25 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
                aria-label={t.clearSearch}
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SelectDropdown
              ariaLabel={t.allProjectTypes}
              value={selectedType}
              options={projectTypeOptions}
              onChange={(val) => {
                setSelectedType(val as 'all' | ProjectType);
                setPage(1);
              }}
              leadingIcon={<Layers className="h-3.5 w-3.5" />}
              align="right"
              triggerClassName="h-[38px]"
            />

            {languageOptions.length > 1 && (
              <SelectDropdown
                ariaLabel={t.languageAria}
                value={selectedLanguage}
                options={languageOptions}
                onChange={(val) => {
                  setSelectedLanguage(val);
                  setPage(1);
                }}
                leadingIcon={<Code2 className="h-3.5 w-3.5" />}
                align="right"
                triggerClassName="h-[38px]"
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => handleCategoryChange('全部')}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedCategory === '全部'
                ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-slate-600 hover:bg-zinc-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
            }`}
          >
            <span>{t.allCategories}</span>
            <span className="font-mono tabular-nums text-[11px] opacity-65">
              {preCategoryItems.length}
            </span>
          </button>

          {CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-slate-600 hover:bg-zinc-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
                }`}
              >
                <span>{CATEGORY_LABELS[locale][category]}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-65">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {subCategoryOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-l-2 border-emerald-500/40 pl-3">
            <button
              type="button"
              onClick={() => {
                setSelectedSubCategory('all');
                setPage(1);
              }}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                selectedSubCategory === 'all'
                  ? 'bg-slate-800 text-white dark:bg-zinc-200 dark:text-zinc-950'
                  : 'text-slate-600 hover:bg-zinc-200/60 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200'
              }`}
            >
              {t.allSubCategories}
            </button>
            {subCategoryOptions.map(({ sub, count }) => {
              const active = selectedSubCategory === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSelectedSubCategory(sub);
                    setPage(1);
                  }}
                  className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-slate-800 text-white dark:bg-zinc-200 dark:text-zinc-950'
                      : 'text-slate-600 hover:bg-zinc-200/60 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200'
                  }`}
                >
                  <span>{SUB_CATEGORY_LABELS[locale][sub] ?? sub}</span>
                  <span className="font-mono tabular-nums opacity-65">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {paginatedItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] bg-white/60 dark:bg-[#151B23]/70 py-16 px-4 text-center">
          <p className="text-sm text-slate-500 dark:text-zinc-400">{t.emptyTitle}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.12] bg-zinc-100 dark:bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.12] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedItems.map(({ project, snapshot }, idx) => (
            <ProjectCard
              key={
                issueOverride
                  ? `${issueOverride.issueKey}-${project.repoFullName}`
                  : `${board}-${project.repoFullName}`
              }
              project={project}
              rank={
                boardMode
                  ? (currentPage - 1) * PAGE_SIZE + idx + 1
                  : snapshot?.rank
              }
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
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            className="cursor-pointer rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-3 py-1.5 text-slate-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {t.prevPage}
          </button>
          <span className="font-mono tabular-nums text-slate-500 dark:text-zinc-400">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            className="cursor-pointer rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-3 py-1.5 text-slate-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            {t.nextPage}
          </button>
        </div>
      )}
    </section>
  );
}
