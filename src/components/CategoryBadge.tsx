'use client';

import { memo } from 'react';
import { CATEGORY_LABELS, SUB_CATEGORY_LABELS } from '@/lib/i18n';
import type { Category } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';

export const CATEGORY_DOT_COLORS: Record<Category, string> = {
  'AI Agent': 'bg-violet-500 dark:bg-violet-400',
  AI: 'bg-sky-500 dark:bg-sky-400',
  开发工具: 'bg-emerald-500 dark:bg-emerald-400',
  前端: 'bg-pink-500 dark:bg-pink-400',
  后端: 'bg-amber-500 dark:bg-amber-400',
  数据库: 'bg-cyan-500 dark:bg-cyan-400',
  效率工具: 'bg-lime-500 dark:bg-lime-400',
  其他: 'bg-zinc-400',
};

export const CategoryBadge = memo(function CategoryBadge({
  category,
  subCategory,
}: {
  category: Category;
  subCategory?: string | null;
}) {
  const { locale } = usePreferences();
  const primaryLabel = CATEGORY_LABELS[locale][category];
  const subLabel = subCategory
    ? SUB_CATEGORY_LABELS[locale][subCategory] ?? subCategory
    : null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.08] bg-zinc-100/80 dark:bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-zinc-300 shrink-0">
      <span
        className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT_COLORS[category]}`}
        aria-hidden="true"
      />
      <span>{primaryLabel}</span>
      {subLabel && (
        <span className="text-slate-400 dark:text-zinc-500 font-normal">
          · {subLabel}
        </span>
      )}
    </span>
  );
});
