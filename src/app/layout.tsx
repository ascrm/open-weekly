import type { Metadata, Viewport } from 'next';
import { AppPreferencesProvider } from '@/components/AppPreferencesProvider';
import { CommunitySponsorModals } from '@/components/CommunitySponsorModals';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_CONFIG } from '@/config/site';
import './globals.css';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6f9' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1117' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: 'OpenWeekly · GitHub 精选开源项目发现',
    template: '%s · OpenWeekly',
  },
  description:
    '每日追踪 GitHub 星标增长与全站高星开源项目，支持双榜单切换、多维精细分类、开发者自荐与历史周刊归档。',
  openGraph: {
    type: 'website',
    siteName: 'OpenWeekly',
    locale: 'zh_CN',
    title: 'OpenWeekly · GitHub 精选开源项目发现',
    description:
      '每日追踪 GitHub 星标增长与全站高星开源项目，支持双榜单切换、多维精细分类、开发者自荐与历史周刊归档。',
  },
  twitter: {
    card: 'summary',
    title: 'OpenWeekly · GitHub 精选开源项目发现',
    description:
      '每日追踪 GitHub 星标增长与全站高星开源项目，支持双榜单切换、多维精细分类、开发者自荐与历史周刊归档。',
  },
  alternates: {
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
};

const INIT_PREFERENCES_SCRIPT = `
(function() {
  try {
    var theme = localStorage.getItem('openweekly-theme');
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    var lang = localStorage.getItem('openweekly-lang');
    if (lang === 'en') {
      document.documentElement.lang = 'en';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT_PREFERENCES_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[#F4F6F9] dark:bg-[#0D1117] text-slate-900 dark:text-[#E6EDF3] flex flex-col transition-colors">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-zinc-900 focus:px-3.5 focus:py-2 focus:text-xs focus:font-medium focus:text-white dark:focus:bg-zinc-100 dark:focus:text-zinc-950"
        >
          跳转到主内容
        </a>
        <AppPreferencesProvider>
          <Navbar />
          <main
            id="main-content"
            className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
          >
            {children}
          </main>
          <Footer />
          <CommunitySponsorModals />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
