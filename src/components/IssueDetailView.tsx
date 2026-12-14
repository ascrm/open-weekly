'use client';

import Link from 'next/link';
import { ArrowLeft, Calendar, Layers } from 'lucide-react';
import { formatIssueTitle, MESSAGES } from '@/lib/i18n';
import type { Issue, IssueProject, Project } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { ProjectExplorer } from './ProjectExplorer';

interface IssueDetailViewProps {
  issue: Issue;
  issueProjects: Array<Project & { snapshot: IssueProject }>;
}

export function IssueDetailView({
  issue,
  issueProjects,
}: IssueDetailViewProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].issueDetail;

  return (
    <div className="space-y-7">
      <div className="space-y-4">
        <Link
          href="/issues"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.backToIssues}
        </Link>

        <div className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance text-slate-900 dark:text-zinc-50">
              {formatIssueTitle(issue.title, issue.publishedDate, locale)}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                {issue.publishedDate}
              </span>
              {issue.periodLabel && (
                <span className="font-mono tabular-nums text-slate-400 dark:text-zinc-500">
                  {t.periodPrefix} {issue.periodLabel}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                {t.collectedPrefix ? `${t.collectedPrefix} ` : ''}
                <strong className="font-mono tabular-nums text-slate-800 dark:text-zinc-200">
                  {issueProjects.length}
                </strong>{' '}
                {t.collectedSuffix}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ProjectExplorer
        items={issueProjects.map(({ snapshot, ...project }) => ({
          project,
          snapshot,
        }))}
        issueOverride={{
          issueKey: issue.issueKey,
          issueTitle: issue.title,
          publishedDate: issue.publishedDate,
        }}
      />
    </div>
  );
}
