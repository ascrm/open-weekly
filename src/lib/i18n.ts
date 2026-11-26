import type { Category, ImportLog } from './types';

export type Locale = 'zh' | 'en';

export const CATEGORY_LABELS: Record<Locale, Record<Category, string>> = {
  zh: {
    'AI Agent': 'AI Agent',
    AI: 'AI',
    开发工具: '开发工具',
    前端: '前端',
    后端: '后端',
    数据库: '数据库',
    效率工具: '效率工具',
    其他: '其他',
  },
  en: {
    'AI Agent': 'AI Agent',
    AI: 'AI',
    开发工具: 'Dev Tools',
    前端: 'Frontend',
    后端: 'Backend',
    数据库: 'Database',
    效率工具: 'Productivity',
    其他: 'Other',
  },
};

export const MESSAGES = {
  zh: {
    nav: {
      discover: '发现项目',
      rankings: '榜单',
      issues: '历史周刊',
      submit: '首发自荐',
      community: '社区',
      sponsor: '赞赏',
      toggleLanguage: '切换英文',
      toggleToLight: '切换白天模式',
      toggleToDark: '切换黑夜模式',
    },
    footer: {
      brand: 'OpenWeekly · 开源项目发现平台',
      tagline: '每周更新 · 追踪 GitHub 开源生态动态',
      community: '加入社区',
      sponsor: '赞赏支持',
    },
    home: {
      title: 'GitHub 精选开源项目发现',
      subtitle:
        '每周持续追踪并整理 GitHub 热门开源项目，自动去重与分类归档，帮助你高效发现近期值得关注的开源工具与项目。',
      collectedPrefix: '已收录',
      collectedSuffix: '个项目',
      issuesPrefix: '共',
      issuesSuffix: '期周刊',
      weeklyBadge: '本周更新',
      publishedDate: '发布日期',
      issueCountPrefix: '本期收录',
      issueCountSuffix: '个项目',
      lastSync: '最近同步',
      viewIssue: '查看本期榜单',
    },
    explorer: {
      searchPlaceholder: '搜索项目名称、作者或简介...',
      clearSearch: '清空搜索',
      sortLabel: '排序',
      sortAria: '按收录时间排序',
      sortNewest: '最新收录',
      sortOldest: '最早收录',
      allCategories: '全部',
      totalPrefix: '共找到',
      totalSuffix: '个项目',
      resetFilters: '重置筛选',
      emptyTitle: '没有符合当前条件的开源项目',
      clearFilters: '清空筛选条件',
      prevPage: '上一页',
      nextPage: '下一页',
    },
    card: {
      noDescription: '暂无简介',
      visitRepoPrefix: '访问',
      visitRepoSuffix: 'GitHub 仓库',
    },
    issues: {
      title: '历史周刊归档',
      subtitle: '按时间保留每一期周刊的完整收录记录，历史期次不会因后续更新而被覆盖。',
      empty: '暂无已导入周刊，请先运行同步脚本导入数据。',
      periodPrefix: '统计周期',
      itemCountSuffix: '项',
      issueCodePrefix: '期号',
      viewProjects: '查看本期项目',
      logsTitle: '最近导入记录',
      logsEmpty: '暂无导入执行记录。',
      statusSuccess: '成功',
      statusSkipped: '已跳过',
      statusFailed: '失败',
      triggerSchedule: '定时更新',
      triggerManual: '手动触发',
      triggerCli: '命令行',
    },
    issueDetail: {
      backToIssues: '返回历史周刊',
      periodPrefix: '统计周期',
      collectedPrefix: '收录',
      collectedSuffix: '个项目',
    },
    rankings: {
      title: '多维开源榜单',
      subtitle:
        '基于每日 GitHub 仓库快照构建，覆盖近 30 天新锐黑马、主流编程语言与 AI 生态精选。',
      updatedAt: '快照日期',
      empty: '暂无榜单数据，请先运行快照采集脚本。',
      tabDarkHorses: '黑马榜',
      tabLanguages: '语言分榜',
      tabAiPicks: 'AI 精选',
      descDarkHorses: '近 30 天内新创建且 Star 迅速增长的潜力开源项目',
      descLanguages: '按主流编程语言聚合的活跃高星开源项目',
      descAiPicks: '聚焦 AI Agent、大模型与智能体工具生态的精选项目',
      allAi: '全部',
      createdPrefix: '创建于',
      forksLabel: 'Forks',
    },
    modals: {
      close: '关闭弹窗',
      qrMissingPrefix: '暂未上传二维码图片，请将图片放置到',
      wechatPay: '微信赞赏',
      alipayPay: '支付宝赞赏',
      copy: '复制',
      copied: '已复制',
    },
    submit: {
      title: '开发者首发曝光 & 项目自荐',
      subtitle:
        '好项目不该被埋没在海量仓库里。提交你的公开开源作品，审核通过后将展示在首发榜单并同步进入主发现页。',
      rulesTitle: '投稿准入门槛',
      rule1: '必须为可公开访问的 GitHub 开源仓库，且包含开源协议（License）',
      rule2: '清晰写明一句话定位（至少 6 个字）与至少 2 条核心亮点（总计不少于 20 字）',
      rule3: '审核通过后由 GitHub Actions 自动校验仓库元数据并上线展示',
      formTitle: '填写自荐信息',
      repoLabel: 'GitHub 仓库地址',
      repoPlaceholder: 'https://github.com/owner/repo',
      categoryLabel: '所属分类',
      taglineLabel: '一句话项目定位',
      taglinePlaceholder: '用一句话说清这个项目解决什么问题、面向谁',
      highlightsLabel: '核心亮点（每行一条，至少 2 条）',
      highlightsPlaceholder: '例如：\n零外部依赖，开箱即用支持本地部署\n性能比同类工具提升 3 倍，支持暗黑模式',
      authorLabel: '开发者 GitHub 账号（选填）',
      authorPlaceholder: '例如：@yourname',
      submitIssueBtn: '前往 GitHub 提交自荐',
      copyPayloadBtn: '复制投稿内容',
      copiedPayloadBtn: '已复制投稿内容',
      repoUnconfiguredHint:
        '尚未在 src/config/site.ts 配置 githubRepo，当前可先点击「复制投稿内容」留存或配置后直达 GitHub Issue 提交。',
      errInvalidRepo: '请输入合法的 GitHub 仓库地址（如 https://github.com/owner/repo）',
      errTaglineShort: '一句话定位至少需要 6 个字符',
      errHighlightsMin: '请至少填写 2 条核心亮点，且总长度不少于 20 个字符',
      showcaseTitle: '开发者首发项目',
      launchBadge: '开发者首发',
      emptyTitle: '暂无开发者自荐首发项目',
      emptyDesc: '成为第一位在 OpenWeekly 首发亮相的独立开发者，让更多开发者发现你的开源作品。',
      byAuthor: '作者',
    },
  },
  en: {
    nav: {
      discover: 'Discover',
      rankings: 'Rankings',
      issues: 'Issues',
      submit: 'Launchpad',
      community: 'Community',
      sponsor: 'Sponsor',
      toggleLanguage: 'Switch to Chinese',
      toggleToLight: 'Switch to light mode',
      toggleToDark: 'Switch to dark mode',
    },
    footer: {
      brand: 'OpenWeekly · Open-Source Discovery Hub',
      tagline: 'Updated weekly · Tracking GitHub open-source trends',
      community: 'Community',
      sponsor: 'Sponsor',
    },
    home: {
      title: 'Discover Curated GitHub Projects',
      subtitle:
        'Curated GitHub open-source projects updated weekly with automatic deduplication, categorization, and historical archives.',
      collectedPrefix: '',
      collectedSuffix: 'projects',
      issuesPrefix: '',
      issuesSuffix: 'issues',
      weeklyBadge: 'Weekly Update',
      publishedDate: 'Published',
      issueCountPrefix: 'Includes',
      issueCountSuffix: 'projects',
      lastSync: 'Last synced',
      viewIssue: 'View This Issue',
    },
    explorer: {
      searchPlaceholder: 'Search by project name, owner, or description...',
      clearSearch: 'Clear search',
      sortLabel: 'Sort',
      sortAria: 'Sort by collection date',
      sortNewest: 'Newest First',
      sortOldest: 'Oldest First',
      allCategories: 'All',
      totalPrefix: '',
      totalSuffix: 'projects found',
      resetFilters: 'Reset filters',
      emptyTitle: 'No matching open-source projects found',
      clearFilters: 'Clear all filters',
      prevPage: 'Previous',
      nextPage: 'Next',
    },
    card: {
      noDescription: 'No description provided',
      visitRepoPrefix: 'Open',
      visitRepoSuffix: 'on GitHub',
    },
    issues: {
      title: 'Weekly Archives',
      subtitle:
        'Complete historical snapshots preserved per issue without being overwritten by future syncs.',
      empty: 'No weekly issues imported yet. Run the sync script first.',
      periodPrefix: 'Period',
      itemCountSuffix: 'items',
      issueCodePrefix: 'Issue',
      viewProjects: 'View Projects',
      logsTitle: 'Recent Import Logs',
      logsEmpty: 'No import execution logs yet.',
      statusSuccess: 'Success',
      statusSkipped: 'Skipped',
      statusFailed: 'Failed',
      triggerSchedule: 'Scheduled',
      triggerManual: 'Manual',
      triggerCli: 'CLI',
    },
    issueDetail: {
      backToIssues: 'Back to Archives',
      periodPrefix: 'Period',
      collectedPrefix: '',
      collectedSuffix: 'projects',
    },
    rankings: {
      title: 'Open-Source Rankings',
      subtitle:
        'Built from daily GitHub snapshots covering rising newcomers, top programming languages, and curated AI projects.',
      updatedAt: 'Snapshot',
      empty: 'No ranking data available yet. Run the snapshot script first.',
      tabDarkHorses: 'Rising Newcomers',
      tabLanguages: 'By Language',
      tabAiPicks: 'AI Picks',
      descDarkHorses:
        'Fast-growing open-source projects created in the last 30 days',
      descLanguages:
        'Top active open-source projects grouped by programming language',
      descAiPicks:
        'Curated AI Agent, LLM, and agentic tooling projects',
      allAi: 'All',
      createdPrefix: 'Created',
      forksLabel: 'Forks',
    },
    modals: {
      close: 'Close dialog',
      qrMissingPrefix: 'QR image not found yet. Place the file at',
      wechatPay: 'WeChat Pay',
      alipayPay: 'Alipay',
      copy: 'Copy',
      copied: 'Copied',
    },
    submit: {
      title: 'Developer Launchpad & Submission',
      subtitle:
        'Great indie open-source projects deserve visibility. Submit your public repository to get featured on the Launchpad and main discovery feed.',
      rulesTitle: 'Submission Criteria',
      rule1: 'Must be a public GitHub repository with an open-source license',
      rule2: 'Clear one-line tagline (min 6 chars) and at least 2 highlights (min 20 chars)',
      rule3: 'Approved submissions are verified via GitHub API and published automatically',
      formTitle: 'Submit Your Project',
      repoLabel: 'GitHub Repository URL',
      repoPlaceholder: 'https://github.com/owner/repo',
      categoryLabel: 'Category',
      taglineLabel: 'One-line Tagline',
      taglinePlaceholder: 'Describe what your project solves and who it is for',
      highlightsLabel: 'Key Highlights (one per line, at least 2)',
      highlightsPlaceholder: 'Example:\nZero external dependencies, ready for self-hosting\n3x faster than alternatives with full dark mode',
      authorLabel: 'Developer GitHub Handle (optional)',
      authorPlaceholder: 'e.g. @yourname',
      submitIssueBtn: 'Submit via GitHub Issue',
      copyPayloadBtn: 'Copy Submission',
      copiedPayloadBtn: 'Copied!',
      repoUnconfiguredHint:
        'Configure githubRepo in src/config/site.ts to jump directly to GitHub Issue creation, or copy the formatted payload now.',
      errInvalidRepo: 'Please enter a valid GitHub repo URL (e.g. https://github.com/owner/repo)',
      errTaglineShort: 'Tagline must be at least 6 characters long',
      errHighlightsMin: 'Please provide at least 2 highlights (min 20 characters total)',
      showcaseTitle: 'Featured Indie Launches',
      launchBadge: 'Indie Launch',
      emptyTitle: 'No Indie Launches Yet',
      emptyDesc: 'Be the first developer to launch your open-source project on OpenWeekly.',
      byAuthor: 'By',
    },
  },
} as const;

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatIssueTitle(
  title: string,
  publishedDate: string,
  locale: Locale
): string {
  if (locale === 'zh') {
    return title;
  }
  if (title === '开发者首发') {
    return 'Indie Launch';
  }
  const match = title.match(/^(\d{4})年(\d{1,2})月第(\d+)周$/);
  if (match) {
    const year = match[1];
    const monthIndex = Number(match[2]) - 1;
    const week = match[3];
    const monthLabel = EN_MONTHS[monthIndex] ?? match[2];
    return `${monthLabel} ${year} · Week ${week}`;
  }
  return `${publishedDate} Weekly`;
}

export function formatDateTime(isoString: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(isoString));
}

export function formatImportLogMessage(log: ImportLog, locale: Locale): string {
  if (locale === 'zh') {
    return log.message;
  }
  if (log.status === 'success') {
    const issueLabel = log.issueTitle
      ? formatIssueTitle(log.issueTitle, log.issueKey ?? '', 'en')
      : log.issueKey ?? 'issue';
    return `Imported ${issueLabel} (${log.projectsTotal} total: ${log.projectsAdded} added, ${log.projectsUpdated} updated)`;
  }
  if (log.status === 'skipped') {
    const issueLabel = log.issueKey ? ` (${log.issueKey})` : '';
    return `No new weekly issue found${issueLabel}; skipped import`;
  }
  return log.message;
}
