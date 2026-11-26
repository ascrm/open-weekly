'use client';

import { useEffect, useState } from 'react';
import { Check, Coffee, Copy, ExternalLink, QrCode, Users, X } from 'lucide-react';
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

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] p-4">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-44 w-44 rounded-lg object-contain bg-white p-1.5"
        />
      ) : (
        <div className="h-44 w-44 rounded-lg border border-dashed border-zinc-300 dark:border-white/[0.14] flex flex-col items-center justify-center gap-2 px-3 text-center">
          <QrCode className="h-8 w-8 text-zinc-400 dark:text-zinc-500" />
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
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </span>
      )}
    </div>
  );
}

export function CommunitySponsorModals() {
  const { activeModal, closeModal, locale } = usePreferences();
  const [copied, setCopied] = useState(false);
  const t = MESSAGES[locale].modals;

  useEffect(() => {
    if (!activeModal) {
      return;
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeModal();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, closeModal]);

  useEffect(() => {
    setCopied(false);
  }, [activeModal]);

  if (!activeModal) {
    return null;
  }

  async function handleCopyContact() {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.community.contactValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const isCommunity = activeModal === 'community';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={closeModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-white/[0.12] bg-white dark:bg-[#1B1F27] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-100 dark:bg-[#13161C] text-zinc-800 dark:text-zinc-100">
              {isCommunity ? (
                <Users className="h-4 w-4" />
              ) : (
                <Coffee className="h-4 w-4" />
              )}
            </span>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {isCommunity
                  ? locale === 'zh'
                    ? SITE_CONFIG.community.nameZh
                    : SITE_CONFIG.community.nameEn
                  : locale === 'zh'
                    ? SITE_CONFIG.sponsor.titleZh
                    : SITE_CONFIG.sponsor.titleEn}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            aria-label={t.close}
            className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {isCommunity
            ? locale === 'zh'
              ? SITE_CONFIG.community.descZh
              : SITE_CONFIG.community.descEn
            : locale === 'zh'
              ? SITE_CONFIG.sponsor.descZh
              : SITE_CONFIG.sponsor.descEn}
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

            <div className="rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#13161C] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <span className="text-zinc-500 dark:text-zinc-400">
                  {locale === 'zh'
                    ? SITE_CONFIG.community.contactLabelZh
                    : SITE_CONFIG.community.contactLabelEn}
                  ：
                </span>
                <span className="font-mono text-zinc-800 dark:text-zinc-200 break-all">
                  {SITE_CONFIG.community.contactValue}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyContact}
                className="cursor-pointer inline-flex items-center gap-1 rounded border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1B1F27] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    {t.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    {t.copy}
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-center text-zinc-500 dark:text-zinc-400">
              {locale === 'zh'
                ? SITE_CONFIG.community.noteZh
                : SITE_CONFIG.community.noteEn}
            </p>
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-colors"
                >
                  {locale === 'zh'
                    ? SITE_CONFIG.sponsor.externalLabelZh
                    : SITE_CONFIG.sponsor.externalLabelEn}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
