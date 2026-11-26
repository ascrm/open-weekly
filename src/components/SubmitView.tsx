'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Rocket,
  Send,
  Star,
  User,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { CATEGORY_LABELS, MESSAGES } from '@/lib/i18n';
import { CATEGORIES, type Category, type Submission } from '@/lib/types';
import { usePreferences } from './AppPreferencesProvider';
import { CategoryBadge } from './CategoryBadge';

const GITHUB_REPO_URL_REGEX =
  /^https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/i;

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

  function validateForm(): {
    owner: string;
    name: string;
    cleanRepoUrl: string;
    highlights: string[];
  } | null {
    const trimmedUrl = repoUrl.trim();
    const match = trimmedUrl.match(GITHUB_REPO_URL_REGEX);
    if (!match) {
      setErrorMsg(t.errInvalidRepo);
      return null;
    }

    const trimmedTagline = tagline.trim();
    if (trimmedTagline.length < 6) {
      setErrorMsg(t.errTaglineShort);
      return null;
    }

    const highlights = highlightsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-*•\d.\s]+/, '').trim())
      .filter(Boolean);
    const totalHighlightsLength = highlights.join('').length;
    if (highlights.length < 2 || totalHighlightsLength < 20) {
      setErrorMsg(t.errHighlightsMin);
      return null;
    }

    setErrorMsg('');
    return {
      owner: match[1],
      name: match[2],
      cleanRepoUrl: `https://github.com/${match[1]}/${match[2]}`,
      highlights,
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
    if (!validated) {
      return;
    }

    const targetRepo = SITE_CONFIG.githubRepo.trim();
    if (!targetRepo) {
      setErrorMsg(t.repoUnconfiguredHint);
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
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission error
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {t.title}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          {t.subtitle}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.rulesTitle}
            </h2>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
              {[t.rule1, t.rule2, t.rule3].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={handleSubmitIssue}
            className="rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.formTitle}
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.repoLabel}
              </label>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder={t.repoPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="cursor-pointer w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[locale][cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.taglineLabel}
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={t.taglinePlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.highlightsLabel}
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={t.highlightsPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.authorLabel}
              </label>
              <input
                type="text"
                value={authorGithub}
                onChange={(e) => setAuthorGithub(e.target.value)}
                placeholder={t.authorPlaceholder}
                className="w-full rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/25"
              />
            </div>

            {errorMsg && (
              <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                {errorMsg}
              </p>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-xs font-medium text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                {t.submitIssueBtn}
              </button>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    {t.copiedPayloadBtn}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.copyPayloadBtn}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Rocket className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {t.showcaseTitle}
              </h2>
            </div>
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {submissions.length}
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.12] bg-white/60 dark:bg-[#1B1F27]/70 py-16 px-6 text-center space-y-2">
              <Rocket className="h-8 w-8 mx-auto text-zinc-400 dark:text-zinc-500" />
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {t.emptyTitle}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                {t.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((item) => {
                const displayTagline =
                  locale === 'zh'
                    ? item.taglineZh || item.tagline
                    : item.tagline;

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] p-5 space-y-3 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                            <Rocket className="h-3 w-3" />
                            {t.launchBadge}
                          </span>
                          <a
                            href={item.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 hover:text-black dark:hover:text-white transition-colors"
                          >
                            {item.name}
                          </a>
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            <User className="h-3 w-3 shrink-0" />
                            {item.owner}
                          </span>
                        </div>
                      </div>

                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${cardText.visitRepoPrefix} ${item.repoFullName} ${cardText.visitRepoSuffix}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-white/[0.04] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryBadge category={item.category} />
                      {item.language && (
                        <span className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.language}
                        </span>
                      )}
                      {item.license && (
                        <span className="rounded-full border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.license}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                      {displayTagline}
                    </p>

                    {item.highlights.length > 0 && (
                      <ul className="space-y-1 pl-4 list-disc text-xs text-zinc-600 dark:text-zinc-300">
                        {item.highlights.map((hl, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {hl}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <div className="flex items-center gap-3 font-mono">
                        {item.starsText && (
                          <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                            <Star className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400/90" />
                            {item.starsText}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {t.byAuthor} {item.authorGithub}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                        <Calendar className="h-3 w-3" />
                        {item.submittedAt}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
