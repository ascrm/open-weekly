'use client';

import Link from 'next/link';
import { ArrowRight, Calendar, FileText, History } from 'lucide-react';
import {
  formatDateTime,
  formatImportLogMessage,
  formatIssueTitle,
  MESSAGES,
} from '@/lib/i18n';
import type { ImportLog, Issue } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';

interface IssuesViewProps {
  issues: Issue[];
  logs: ImportLog[];
}

export function IssuesView({ issues, logs }: IssuesViewProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].issues;

  function getStatusBadge(status: ImportLog['status']) {
    if (status === 'success') {
      return (
        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          {t.statusSuccess}
        </span>
      );
    }
    if (status === 'skipped') {
      return (
        <span className="rounded-full border border-zinc-500/25 bg-zinc-500/10 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-300">
          {t.statusSkipped}
        </span>
      );
    }
    return (
      <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
        {t.statusFailed}
      </span>
    );
  }

  function getTriggerLabel(triggerType: ImportLog['triggerType']): string {
    if (triggerType === 'schedule') return t.triggerSchedule;
    if (triggerType === 'manual') return t.triggerManual;
    return t.triggerCli;
  }

  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-balance text-slate-900 dark:text-zinc-50">
          {t.title}
        </h1>
        <p className="text-sm text-pretty text-slate-600 dark:text-zinc-400 max-w-[65ch]">
          {t.subtitle}
        </p>
      </section>

      {issues.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] bg-white/60 dark:bg-[#151B23]/70 py-14 px-4 text-center text-sm text-slate-500 dark:text-zinc-400">
          {t.empty}
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {issues.map((issue) => (
            <div
              key={issue.issueKey}
              className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/issues/${issue.issueKey}`}
                      className="text-lg font-semibold text-slate-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
                    >
                      {formatIssueTitle(issue.title, issue.publishedDate, locale)}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                        {issue.publishedDate}
                      </span>
                      {issue.periodLabel && (
                        <span className="font-mono tabular-nums text-slate-400 dark:text-zinc-500">
                          {t.periodPrefix} {issue.periodLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="rounded-full border border-zinc-200 dark:border-white/[0.08] bg-[#F4F6F9] dark:bg-white/[0.03] px-2.5 py-0.5 font-mono tabular-nums text-xs text-slate-700 dark:text-zinc-300 shrink-0">
                    {issue.projectCount} {t.itemCountSuffix}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.06] flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {t.issueCodePrefix} {issue.issueKey}
                  </span>
                </span>

                <Link
                  href={`/issues/${issue.issueKey}`}
                  className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  {t.viewProjects}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500 dark:text-zinc-400" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
            {t.logsTitle}
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.logsEmpty}</p>
        ) : (
          <div className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] divide-y divide-zinc-100 dark:divide-white/[0.06]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  {getStatusBadge(log.status)}
                  <span className="rounded border border-zinc-200 dark:border-white/[0.08] px-1.5 py-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    {getTriggerLabel(log.triggerType)}
                  </span>
                  {log.issueKey && (
                    <span className="font-mono tabular-nums text-slate-700 dark:text-zinc-300">
                      {log.issueKey}
                    </span>
                  )}
                  <span className="text-slate-600 dark:text-zinc-300 truncate">
                    {formatImportLogMessage(log, locale)}
                  </span>
                </div>

                <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500 shrink-0">
                  {formatDateTime(log.runAt, locale)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
