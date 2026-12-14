'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Rocket,
  Send,
  Star,
  User,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { CATEGORY_LABELS, MESSAGES } from '@/lib/i18n';
import { normalizeGitHubRepo } from '@/lib/parser';
import { CATEGORIES, type Category, type Submission } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { CATEGORY_DOT_COLORS, CategoryBadge } from './CategoryBadge';
import { SelectDropdown, type SelectOption } from './SelectDropdown';

function parseHighlightLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.\s]+/, '').trim())
    .filter(Boolean);
}

export function SubmitView({ submissions }: { submissions: Submission[] }) {
  const { locale } = usePreferences();
  const t = MESSAGES[locale].submit;
  const cardText = MESSAGES[locale].card;

  const [repoUrl, setRepoUrl] = useState('');
  const [category, setCategory] = useState<Category>('开发工具');
  const [tagline, setTagline] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [authorGithub, setAuthorGithub] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repoInputRef = useRef<HTMLInputElement>(null);
  const taglineInputRef = useRef<HTMLInputElement>(null);
  const highlightsInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const parsedHighlights = useMemo(
    () => parseHighlightLines(highlightsText),
    [highlightsText]
  );
  const categoryOptions = useMemo<SelectOption[]>(
    () =>
      CATEGORIES.map((cat) => ({
        value: cat,
        label: CATEGORY_LABELS[locale][cat],
        dotClassName: CATEGORY_DOT_COLORS[cat],
      })),
    [locale]
  );
  const highlightsCharCount = parsedHighlights.join('').length;
  const targetRepo = SITE_CONFIG.githubRepo.trim();

  function validateForm(): {
    owner: string;
    name: string;
    cleanRepoUrl: string;
    highlights: string[];
  } | null {
    const normalized = normalizeGitHubRepo(repoUrl);
    if (!normalized) {
      setErrorMsg(t.errInvalidRepo);
      repoInputRef.current?.focus();
      return null;
    }

    if (
      submissions.some(
        (item) => item.repoFullName === normalized.repoFullName
      )
    ) {
      setErrorMsg(t.errDuplicateRepo);
      repoInputRef.current?.focus();
      return null;
    }

    const trimmedTagline = tagline.trim();
    if (trimmedTagline.length < 6) {
      setErrorMsg(t.errTaglineShort);
      taglineInputRef.current?.focus();
      return null;
    }

    if (parsedHighlights.length < 2 || highlightsCharCount < 20) {
      setErrorMsg(t.errHighlightsMin);
      highlightsInputRef.current?.focus();
      return null;
    }

    setErrorMsg('');
    return {
      owner: normalized.owner,
      name: normalized.name,
      cleanRepoUrl: normalized.githubUrl,
      highlights: parsedHighlights,
    };
  }

  function buildIssueMarkdown(validated: {
    cleanRepoUrl: string;
    highlights: string[];
  }): string {
    const cleanAuthor = authorGithub.trim().replace(/^@/, '');
    return [
      `### 仓库地址`,
      validated.cleanRepoUrl,
      '',
      `### 所属分类`,
      category,
      '',
      `### 一句话定位`,
      tagline.trim(),
      '',
      `### 核心亮点`,
      ...validated.highlights.map((item) => `- ${item}`),
      '',
      `### 开发者 GitHub`,
      cleanAuthor ? `@${cleanAuthor}` : '未填写',
    ].join('\n');
  }

  function handleSubmitIssue(e: React.FormEvent) {
    e.preventDefault();
    const validated = validateForm();
    if (!validated || !targetRepo) {
      return;
    }

    const title = `[自荐] ${validated.owner}/${validated.name} - ${tagline.trim()}`;
    const body = buildIssueMarkdown(validated);
    const url = `https://github.com/${targetRepo}/issues/new?labels=submission&title=${encodeURIComponent(
      title
    )}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleCopyPayload() {
    const validated = validateForm();
    if (!validated) {
      return;
    }
    const markdown = buildIssueMarkdown(validated);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission error
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-balance text-slate-900 dark:text-zinc-50">
          {t.title}
        </h1>
        <p className="text-sm text-pretty text-slate-600 dark:text-zinc-400 max-w-[65ch] leading-relaxed">
          {t.subtitle}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              {t.rulesTitle}
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-300">
              {[t.rule1, t.rule2, t.rule3].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={handleSubmitIssue}
            noValidate
            className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              {t.formTitle}
            </h2>

            <div className="space-y-1.5">
              <label
                htmlFor="submit-repo-url"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                {t.repoLabel}
              </label>
              <input
                ref={repoInputRef}
                id="submit-repo-url"
                name="repoUrl"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder={t.repoPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="submit-category"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                {t.categoryLabel}
              </label>
              <SelectDropdown
                id="submit-category"
                ariaLabel={t.categoryLabel}
                value={category}
                options={categoryOptions}
                onChange={(val) => setCategory(val as Category)}
                fullWidth={true}
                triggerClassName="py-2 text-sm font-normal bg-[#F4F6F9] dark:bg-[#0D1117]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="submit-tagline"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                {t.taglineLabel}
              </label>
              <input
                ref={taglineInputRef}
                id="submit-tagline"
                name="tagline"
                type="text"
                autoComplete="off"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={t.taglinePlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="submit-highlights"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  {t.highlightsLabel}
                </label>
                <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                  {t.highlightsProgressPrefix} {parsedHighlights.length}{' '}
                  {t.highlightsLinesUnit} / {highlightsCharCount}{' '}
                  {t.highlightsCharsUnit}
                </span>
              </div>
              <textarea
                ref={highlightsInputRef}
                id="submit-highlights"
                name="highlights"
                rows={4}
                autoComplete="off"
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={t.highlightsPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="submit-author"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                {t.authorLabel}
              </label>
              <input
                id="submit-author"
                name="authorGithub"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={authorGithub}
                onChange={(e) => setAuthorGithub(e.target.value)}
                placeholder={t.authorPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-400 dark:focus:border-white/25"
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                aria-live="polite"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300"
              >
                {errorMsg}
              </p>
            )}

            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                {targetRepo && (
                  <button
                    type="submit"
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-xs font-medium text-white dark:text-zinc-950 hover:bg-slate-800 dark:hover:bg-white transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.submitIssueBtn}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className={
                    targetRepo
                      ? 'cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 transition-colors'
                      : 'cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-xs font-medium text-white dark:text-zinc-950 hover:bg-slate-800 dark:hover:bg-white transition-colors'
                  }
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      {t.copiedPayloadBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.copyPayloadBtn}
                    </>
                  )}
                </button>
              </div>

              {targetRepo && (
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                  {t.submitHint}
                </p>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-zinc-200/90 dark:border-white/[0.09] bg-white dark:bg-[#151B23] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-slate-500 dark:text-zinc-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {t.showcaseTitle}
                </h2>
              </div>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-zinc-400">
                {submissions.length}
              </span>
            </div>

            {submissions.length === 0 ? (
              <div className="py-16 px-6 text-center space-y-2">
                <Rocket className="h-8 w-8 mx-auto text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-800 dark:text-zinc-200">
                  {t.emptyTitle}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                  {t.emptyDesc}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-white/[0.07]">
                {submissions.map((item) => {
                  const displayTagline =
                    locale === 'zh'
                      ? item.taglineZh || item.tagline
                      : item.tagline;

                  return (
                    <article
                      key={item.id}
                      className="p-5 space-y-3 hover:bg-[#F8FAFC] dark:hover:bg-[#1C232D] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                              <Rocket className="h-3 w-3" aria-hidden="true" />
                              {t.launchBadge}
                            </span>
                            <a
                              href={item.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              translate="no"
                              className="text-base font-semibold tracking-tight text-slate-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
                            >
                              {item.name}
                            </a>
                            <span
                              translate="no"
                              className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-zinc-400"
                            >
                              <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {item.owner}
                            </span>
                          </div>
                        </div>

                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${cardText.visitRepoPrefix} ${item.repoFullName} ${cardText.visitRepoSuffix}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-white/[0.04] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                        >
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={item.category} />
                        {item.language && (
                          <span
                            translate="no"
                            className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-400"
                          >
                            {item.language}
                          </span>
                        )}
                        {item.license && (
                          <span
                            translate="no"
                            className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-400"
                          >
                            {item.license}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {displayTagline}
                      </p>

                      {item.highlights.length > 0 && (
                        <ul className="space-y-1 pl-4 list-disc text-xs text-slate-600 dark:text-zinc-300">
                          {item.highlights.map((hl, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {hl}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
                        <div className="flex items-center gap-3 font-mono tabular-nums">
                          {item.starsText && (
                            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-zinc-300">
                              <Star
                                className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400/90"
                                aria-hidden="true"
                              />
                              {item.starsText}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3" aria-hidden="true" />
                            {t.byAuthor}{' '}
                            <span translate="no">{item.authorGithub}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {item.issueUrl && (
                            <a
                              href={item.issueUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
                            >
                              {t.viewIssue}
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {item.submittedAt}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
