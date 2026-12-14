'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatIssueTitle, MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';
import type { CardProject } from './ProjectCard';
import { ProjectExplorer } from './ProjectExplorer';

interface LatestIssueSummary {
  issueKey: string;
  title: string;
  publishedDate: string;
  periodLabel: string | null;
  projectCount: number;
}

interface HomeViewProps {
  projects: CardProject[];
  issuesCount: number;
  latestIssue: LatestIssueSummary | null;
  lastSyncAt: string | null;
  snapshotDate: string | null;
}

export function HomeView({
  projects,
  issuesCount,
  latestIssue,
  snapshotDate,
}: HomeViewProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].home;

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-balance text-slate-900 dark:text-zinc-50">
            {t.title}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
            {t.collectedPrefix ? `${t.collectedPrefix} ` : ''}
            <span className="text-slate-700 dark:text-zinc-300 font-medium">
              {projects.length}
            </span>{' '}
            {t.collectedSuffix}
            {' · '}
            {t.issuesPrefix ? `${t.issuesPrefix} ` : ''}
            <span className="text-slate-700 dark:text-zinc-300 font-medium">
              {issuesCount}
            </span>{' '}
            {t.issuesSuffix}
            {snapshotDate && (
              <>
                {' · '}
                {t.snapshotDate} {snapshotDate}
              </>
            )}
          </p>
        </div>

        {latestIssue && (
          <Link
            href={`/issues/${latestIssue.issueKey}`}
            className="group inline-flex items-center gap-2 rounded-full border border-zinc-200/90 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-3.5 py-1.5 text-xs hover:border-zinc-300 dark:hover:border-white/20 transition-colors shrink-0 self-start sm:self-center"
          >
            <span
              className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"
              aria-hidden="true"
            />
            <span className="font-medium text-emerald-700 dark:text-emerald-300">
              {t.weeklyBadge}
            </span>
            <span className="text-slate-700 dark:text-zinc-200 font-medium">
              {formatIssueTitle(
                latestIssue.title,
                latestIssue.publishedDate,
                locale
              )}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </Link>
        )}
      </section>

      <ProjectExplorer projects={projects} boardMode={true} syncUrl={true} />
    </div>
  );
}
