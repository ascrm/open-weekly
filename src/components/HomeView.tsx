'use client';

import Link from 'next/link';
import { ArrowRight, Calendar, Layers, Sparkles } from 'lucide-react';
import { formatDateTime, formatIssueTitle, MESSAGES } from '@/lib/i18n';
import type { ImportLog, Issue, Project } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { ProjectExplorer } from './ProjectExplorer';

interface HomeViewProps {
  projects: Project[];
  issuesCount: number;
  latestIssue: Issue | null;
  latestLog: ImportLog | null;
}

export function HomeView({
  projects,
  issuesCount,
  latestIssue,
  latestLog,
}: HomeViewProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].home;

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {t.title}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              {t.collectedPrefix ? `${t.collectedPrefix} ` : ''}
              <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                {projects.length}
              </strong>{' '}
              {t.collectedSuffix}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              {t.issuesPrefix ? `${t.issuesPrefix} ` : ''}
              <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                {issuesCount}
              </strong>{' '}
              {t.issuesSuffix}
            </span>
          </div>
        </div>

        {latestIssue && (
          <div className="rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  {t.weeklyBadge}
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {formatIssueTitle(
                    latestIssue.title,
                    latestIssue.publishedDate,
                    locale
                  )}
                </span>
                {latestIssue.periodLabel && (
                  <span className="font-mono text-zinc-500">
                    ({latestIssue.periodLabel})
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.publishedDate}{' '}
                <span className="font-mono text-zinc-700 dark:text-zinc-300">
                  {latestIssue.publishedDate}
                </span>
                {' · '}
                {t.issueCountPrefix}{' '}
                <span className="font-mono text-zinc-700 dark:text-zinc-300">
                  {latestIssue.projectCount}
                </span>{' '}
                {t.issueCountSuffix}
                {latestLog && (
                  <>
                    {' · '}
                    {t.lastSync}{' '}
                    <span className="font-mono text-zinc-500 dark:text-zinc-400">
                      {formatDateTime(latestLog.runAt, locale)}
                    </span>
                  </>
                )}
              </p>
            </div>

            <Link
              href={`/issues/${latestIssue.issueKey}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-colors shrink-0 self-start sm:self-center"
            >
              {t.viewIssue}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      <ProjectExplorer
        items={projects.map((project) => ({ project }))}
        showSort={true}
      />
    </div>
  );
}
