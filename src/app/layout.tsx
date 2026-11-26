import type { Metadata } from 'next';
import { AppPreferencesProvider } from '@/components/AppPreferencesProvider';
import { CommunitySponsorModals } from '@/components/CommunitySponsorModals';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'OpenWeekly · GitHub 精选开源项目发现',
  description:
    '每周定期整理与归档值得关注的 GitHub 热门开源项目，支持分类筛选、全文检索与历史周刊浏览。',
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
      <body className="min-h-screen bg-zinc-50 dark:bg-[#13161C] text-zinc-900 dark:text-zinc-100 flex flex-col transition-colors">
        <AppPreferencesProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            {children}
          </main>
          <Footer />
          <CommunitySponsorModals />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
