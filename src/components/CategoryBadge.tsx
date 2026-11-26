'use client';

import { CATEGORY_LABELS } from '@/lib/i18n';
import type { Category } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';

const DOT_COLORS: Record<Category, string> = {
  'AI Agent': 'bg-violet-500 dark:bg-violet-400',
  AI: 'bg-sky-500 dark:bg-sky-400',
  开发工具: 'bg-emerald-500 dark:bg-emerald-400',
  前端: 'bg-pink-500 dark:bg-pink-400',
  后端: 'bg-amber-500 dark:bg-amber-400',
  数据库: 'bg-cyan-500 dark:bg-cyan-400',
  效率工具: 'bg-lime-500 dark:bg-lime-400',
  其他: 'bg-zinc-400',
};

export function CategoryBadge({ category }: { category: Category }) {
  const { locale } = usePreferences();

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.08] bg-zinc-100/80 dark:bg-white/[0.03] px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 shrink-0">
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[category]}`} />
      {CATEGORY_LABELS[locale][category]}
    </span>
  );
}
