'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Coffee,
  Copy,
  ExternalLink,
  QrCode,
  Rss,
  Users,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { MESSAGES } from '@/lib/i18n';
import { usePreferences } from './AppPreferencesProvider';

function QrImageBox({
  src,
  alt,
  label,
  missingHintPrefix,
}: {
  src: string;
  alt: string;
  label?: string;
  missingHintPrefix: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.09] bg-[#F4F6F9] dark:bg-[#0D1117] p-4">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          width={176}
          height={176}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-44 w-44 rounded-lg object-contain bg-white p-1.5"
        />
      ) : (
        <div className="h-44 w-44 rounded-lg border border-dashed border-zinc-300 dark:border-white/[0.14] flex flex-col items-center justify-center gap-2 px-3 text-center">
          <QrCode className="h-8 w-8 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
          <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {missingHintPrefix}
            <br />
            <code className="font-mono text-[10px] text-zinc-700 dark:text-zinc-300">
              public{src}
            </code>
          </p>
        </div>
      )}
      {label && (
        <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
          {label}
        </span>
      )}
    </div>
  );
}

export function CommunitySponsorModals() {
  const { activeModal, closeModal, locale } = usePreferences();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = MESSAGES[locale].modals;

  const isVisible =
    activeModal !== null &&
    !(activeModal === 'community' && !SITE_CONFIG.community.enabled);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeModal();
      }
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isVisible, closeModal]);

  useEffect(() => {
    setCopied(false);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [activeModal]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  async function handleCopyText(text: string) {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const isCommunity = activeModal === 'community';
  const isRss = activeModal === 'rss';

  const feedUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/feed.xml`
      : `${SITE_CONFIG.siteUrl}/feed.xml`;

  const rssReaders = [
    {
      name: 'Follow',
      href: `https://app.follow.is/add?url=${encodeURIComponent(feedUrl)}`,
    },
    {
      name: 'Feedly',
      href: `https://feedly.com/i/subscription/feed/${encodeURIComponent(feedUrl)}`,
    },
    {
      name: 'Inoreader',
      href: `https://www.inoreader.com/feed/${encodeURIComponent(feedUrl)}`,
    },
  ];

  const modalTitle = isCommunity
    ? locale === 'zh'
      ? SITE_CONFIG.community.nameZh
      : SITE_CONFIG.community.nameEn
    : isRss
      ? t.rssTitle
      : locale === 'zh'
        ? SITE_CONFIG.sponsor.titleZh
        : SITE_CONFIG.sponsor.titleEn;

  const modalDescription = isCommunity
    ? locale === 'zh'
      ? SITE_CONFIG.community.descZh
      : SITE_CONFIG.community.descEn
    : isRss
      ? t.rssDesc
      : locale === 'zh'
        ? SITE_CONFIG.sponsor.descZh
        : SITE_CONFIG.sponsor.descEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={closeModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="w-full max-w-lg overscroll-contain rounded-2xl border border-zinc-200 dark:border-white/[0.12] bg-white dark:bg-[#151B23] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] text-slate-800 dark:text-zinc-100">
              {isCommunity ? (
                <Users className="h-4 w-4" aria-hidden="true" />
              ) : isRss ? (
                <Rss className="h-4 w-4 text-orange-500 dark:text-orange-400" aria-hidden="true" />
              ) : (
                <Coffee className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2
                id="modal-title"
                className="text-base font-semibold text-slate-900 dark:text-zinc-100"
              >
                {modalTitle}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            aria-label={t.close}
            className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
          {modalDescription}
        </p>

        {isCommunity ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <QrImageBox
                src={SITE_CONFIG.community.qrImage}
                alt={SITE_CONFIG.community.nameZh}
                missingHintPrefix={t.qrMissingPrefix}
              />
            </div>

            {SITE_CONFIG.community.contactValue && (
              <div className="rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {locale === 'zh'
                      ? SITE_CONFIG.community.contactLabelZh
                      : SITE_CONFIG.community.contactLabelEn}
                    ：
                  </span>
                  <span className="font-mono text-slate-800 dark:text-zinc-200 break-all">
                    {SITE_CONFIG.community.contactValue}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyText(SITE_CONFIG.community.contactValue)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      {t.copy}
                    </>
                  )}
                </button>
              </div>
            )}

            <p className="text-xs text-center text-slate-500 dark:text-zinc-400">
              {locale === 'zh'
                ? SITE_CONFIG.community.noteZh
                : SITE_CONFIG.community.noteEn}
            </p>
          </div>
        ) : isRss ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600 dark:text-zinc-400">
                {t.rssUrlLabel}
              </span>
              <div className="rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-[#0D1117] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                <span className="font-mono text-slate-800 dark:text-zinc-200 truncate">
                  {feedUrl}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopyText(feedUrl)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      {t.copy}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-600 dark:text-zinc-400">
                {t.rssQuickSubscribe}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {rssReaders.map((reader) => (
                  <a
                    key={reader.name}
                    href={reader.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-[#F4F6F9] dark:bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                  >
                    <span translate="no">{reader.name}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                ))}

                <a
                  href="/feed.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 ml-auto text-xs text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors"
                >
                  {t.rssViewRaw}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <QrImageBox
                src={SITE_CONFIG.sponsor.wechatQrImage}
                alt={t.wechatPay}
                label={t.wechatPay}
                missingHintPrefix={t.qrMissingPrefix}
              />
              <QrImageBox
                src={SITE_CONFIG.sponsor.alipayQrImage}
                alt={t.alipayPay}
                label={t.alipayPay}
                missingHintPrefix={t.qrMissingPrefix}
              />
            </div>

            {SITE_CONFIG.sponsor.externalUrl && (
              <div className="flex justify-center">
                <a
                  href={SITE_CONFIG.sponsor.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-colors"
                >
                  {locale === 'zh'
                    ? SITE_CONFIG.sponsor.externalLabelZh
                    : SITE_CONFIG.sponsor.externalLabelEn}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
