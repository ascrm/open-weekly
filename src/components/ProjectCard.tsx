'use client';

import { memo } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Calendar,
  GitFork,
  Star,
  TrendingUp,
  User,
} from 'lucide-react';
import { formatIssueTitle, MESSAGES, PROJECT_TYPE_LABELS } from '@/lib/i18n';
import type { Category, ProjectType } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { CategoryBadge } from './CategoryBadge';

export interface CardProject {
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  descriptionZh?: string;
  category: Category;
  subCategory?: string | null;
  projectType?: ProjectType;
  latestIssueKey?: string | null;
  latestIssueTitle?: string | null;
  lastCollectedAt?: string | null;
  stars?: number | null;
  starsText: string | null;
  forks?: number | null;
  weeklyStars: number | null;
  createdAt?: string | null;
  language: string | null;
}

interface ProjectCardProps {
  project: CardProject;
  rank?: number | null;
  issueLinkOverride?: {
    issueKey: string;
    issueTitle: string;
  };
  descriptionOverride?: string;
  descriptionZhOverride?: string;
  starsOverride?: string | null;
  weeklyStarsOverride?: number | null;
  collectedAtOverride?: string;
}

function formatCompactCount(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(num);
}

function getRankVisuals(rank: number): {
  cardAccent: string;
  badgeStyle: string;
} {
  if (rank === 1) {
    return {
      cardAccent: 'border-t-2 border-t-amber-500/80 dark:border-t-amber-400/75',
      badgeStyle:
        'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
    };
  }
  if (rank === 2) {
    return {
      cardAccent: 'border-t-2 border-t-slate-400/80 dark:border-t-slate-300/60',
      badgeStyle:
        'bg-slate-500/15 text-slate-700 dark:text-slate-200 border border-slate-400/30',
    };
  }
  if (rank === 3) {
    return {
      cardAccent: 'border-t-2 border-t-orange-500/75 dark:border-t-orange-400/70',
      badgeStyle:
        'bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30',
    };
  }
  return {
    cardAccent: '',
    badgeStyle:
      'bg-zinc-100 dark:bg-white/[0.07] text-slate-600 dark:text-zinc-300',
  };
}

export const ProjectCard = memo(function ProjectCard({
  project,
  rank,
  issueLinkOverride,
  descriptionOverride,
  descriptionZhOverride,
  starsOverride,
  weeklyStarsOverride,
  collectedAtOverride,
}: ProjectCardProps) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].card;

  const rawDescription =
    descriptionOverride !== undefined ? descriptionOverride : project.description;
  const zhDescription =
    descriptionZhOverride !== undefined
      ? descriptionZhOverride
      : project.descriptionZh;
  const description =
    locale === 'zh' ? zhDescription || rawDescription : rawDescription;

  const starsText =
    starsOverride !== undefined ? starsOverride : project.starsText;
  const weeklyStars =
    weeklyStarsOverride !== undefined
      ? weeklyStarsOverride
      : project.weeklyStars;
  const issueKey = issueLinkOverride?.issueKey ?? project.latestIssueKey ?? null;
  const rawIssueTitle =
    issueLinkOverride?.issueTitle ?? project.latestIssueTitle ?? null;
  const collectedAt = collectedAtOverride ?? project.lastCollectedAt ?? null;
  const createdAt = project.createdAt ?? null;
  const issueTitle =
    rawIssueTitle && collectedAt
      ? formatIssueTitle(rawIssueTitle, collectedAt, locale)
      : null;

  const rankVisuals = rank != null ? getRankVisuals(rank) : null;

  return (
    <article
      className={`group flex flex-col justify-between rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] p-5 hover:border-zinc-300 dark:hover:border-white/20 hover:bg-[#F8FAFC] dark:hover:bg-[#1C232D] transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_210px] ${
        rankVisuals?.cardAccent ?? ''
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              {rank != null && rankVisuals && (
                <span
                  className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 font-mono tabular-nums text-[11px] font-semibold shrink-0 ${rankVisuals.badgeStyle}`}
                >
                  #{rank}
                </span>
              )}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                translate="no"
                className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
                title={project.githubUrl}
              >
                {project.name}
              </a>
            </div>
            <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-xs text-slate-500 dark:text-zinc-400">
              <User className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span translate="no" className="truncate">
                {project.owner}
              </span>
            </p>
          </div>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.visitRepoPrefix} ${project.repoFullName} ${t.visitRepoSuffix}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-white/[0.04] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CategoryBadge
            category={project.category}
            subCategory={project.subCategory}
          />
          {project.projectType === 'collection' && (
            <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              {PROJECT_TYPE_LABELS[locale].collection}
            </span>
          )}
          {project.language && (
            <span
              translate="no"
              className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-400"
            >
              {project.language}
            </span>
          )}
        </div>

        <p
          className={`mt-3 text-sm leading-relaxed line-clamp-3 ${
            description
              ? 'text-slate-600 dark:text-zinc-300'
              : 'text-slate-400 dark:text-zinc-500 italic'
          }`}
        >
          {description || t.noDescription}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-zinc-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-2.5 font-mono tabular-nums">
          {starsText && (
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-zinc-200">
              <Star className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400/90" aria-hidden="true" />
              {starsText}
            </span>
          )}
          {project.forks != null && (
            <span
              className="inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400"
              title={t.forksLabel}
            >
              <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCompactCount(project.forks)}
            </span>
          )}
          {weeklyStars != null && weeklyStars > 0 && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />+
              {weeklyStars.toLocaleString('en-US')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {issueKey && issueTitle && collectedAt ? (
            <>
              <Link
                href={issueKey === 'community-launch' ? '/submit' : `/issues/${issueKey}`}
                className="rounded px-1.5 py-0.5 text-[11px] bg-zinc-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12] hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {issueTitle}
              </Link>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {collectedAt}
              </span>
            </>
          ) : (
            createdAt && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {t.createdPrefix} {createdAt}
              </span>
            )
          )}
        </div>
      </div>
    </article>
  );
});
