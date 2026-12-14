import type { Category, ImportLog, ProjectType } from './types';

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

export const SUB_CATEGORY_LABELS: Record<Locale, Record<string, string>> = {
  zh: {
    'Agent 框架': 'Agent 框架',
    'Agent Skills': 'Agent Skills',
    'MCP 服务': 'MCP 服务',
    '垂直 Agent': '垂直 Agent',
    大模型与推理: '大模型与推理',
    多模态与视觉: '多模态与视觉',
    'RAG 与知识库': 'RAG 与知识库',
    命令行与终端: '命令行与终端',
    '编辑器与 IDE': '编辑器与 IDE',
    逆向与安全: '逆向与安全',
    构建与测试: '构建与测试',
    'UI 与组件库': 'UI 与组件库',
    'Web 与跨端框架': 'Web 与跨端框架',
    'API 与服务框架': 'API 与服务框架',
    运维与自托管: '运维与自托管',
    关系与通用数据库: '关系与通用数据库',
    向量与图数据库: '向量与图数据库',
    桌面与系统工具: '桌面与系统工具',
    自动化与工作流: '自动化与工作流',
  },
  en: {
    'Agent 框架': 'Agent Frameworks',
    'Agent Skills': 'Agent Skills',
    'MCP 服务': 'MCP Servers',
    '垂直 Agent': 'Vertical Agents',
    大模型与推理: 'LLMs & Inference',
    多模态与视觉: 'Multimodal & Vision',
    'RAG 与知识库': 'RAG & Knowledge',
    命令行与终端: 'CLI & Terminal',
    '编辑器与 IDE': 'Editors & IDEs',
    逆向与安全: 'Security & RE',
    构建与测试: 'Build & Testing',
    'UI 与组件库': 'UI & Components',
    'Web 与跨端框架': 'Web & Cross-Platform',
    'API 与服务框架': 'APIs & Frameworks',
    运维与自托管: 'DevOps & Self-Hosted',
    关系与通用数据库: 'SQL & General DBs',
    向量与图数据库: 'Vector & Graph DBs',
    桌面与系统工具: 'Desktop & System',
    自动化与工作流: 'Automation & Workflow',
  },
};

export const PROJECT_TYPE_LABELS: Record<Locale, Record<ProjectType, string>> = {
  zh: {
    project: '实战项目',
    collection: '合集/教程',
  },
  en: {
    project: 'Projects',
    collection: 'Collections',
  },
};

export const MESSAGES = {
  zh: {
    nav: {
      discover: '发现项目',
      issues: '历史周刊',
      submit: '开发者自荐',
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
      rss: 'RSS 订阅',
    },
    home: {
      title: 'GitHub 精选开源项目发现',
      subtitle:
        '每日追踪 GitHub 星标增长与全站高星开源项目，支持双榜单切换、多维精细分类与历史周刊归档。',
      collectedPrefix: '已追踪',
      collectedSuffix: '个项目',
      issuesPrefix: '共',
      issuesSuffix: '期周刊',
      snapshotDate: '快照日期',
      weeklyBadge: '本周更新',
      publishedDate: '发布日期',
      issueCountPrefix: '本期收录',
      issueCountSuffix: '个项目',
      lastSync: '最近同步',
      viewIssue: '查看本期榜单',
    },
    explorer: {
      boardGrowth: '增长榜',
      boardStars: '总星榜',
      boardGrowthDesc: '按近 7 天新增 Star 排行，快速发现近期爆火项目',
      boardStarsDesc: '按历史累计 Star 数排行，浏览各领域高星经典项目',
      searchPlaceholder: '搜索项目名称、作者或简介…',
      clearSearch: '清空搜索',
      allProjectTypes: '全部形态',
      allLanguages: '全部语言',
      languageAria: '按编程语言筛选',
      allCategories: '全部',
      allSubCategories: '全部细分',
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
      createdPrefix: '创建于',
      forksLabel: 'Forks',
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
    modals: {
      close: '关闭弹窗',
      qrMissingPrefix: '暂未上传二维码图片，请将图片放置到',
      wechatPay: '微信赞赏',
      alipayPay: '支付宝赞赏',
      copy: '复制',
      copied: '已复制',
      rssTitle: 'RSS 订阅周刊',
      rssDesc:
        '将下方订阅地址复制到任意 RSS 阅读器（如 Follow、Inoreader、Feedly、NetNewsWire），每周发布新周刊时自动推送更新。',
      rssUrlLabel: '订阅地址',
      rssQuickSubscribe: '一键添加到阅读器',
      rssViewRaw: '查看原始 XML',
    },
    submit: {
      title: '开发者自荐',
      subtitle:
        '好项目不该被埋没在海量仓库里。提交你的公开开源作品，审核通过后将展示在开发者自荐列表并同步进入首页发现页。',
      rulesTitle: '投稿准入门槛',
      rule1: '必须为公开活跃的 GitHub 仓库，且包含标准开源协议（不支持无协议或未识别协议）',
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
      highlightsProgressPrefix: '当前',
      highlightsLinesUnit: '条',
      highlightsCharsUnit: '字',
      authorLabel: '开发者 GitHub 账号（选填）',
      authorPlaceholder: '例如：@yourname',
      submitIssueBtn: '前往 GitHub 提交自荐',
      submitHint: '点击后将跳转至 GitHub 预填自荐工单，确认提交即可进入审核流程',
      copyPayloadBtn: '复制投稿内容',
      copiedPayloadBtn: '已复制投稿内容',
      errInvalidRepo: '请输入合法的 GitHub 仓库地址（如 https://github.com/owner/repo）',
      errDuplicateRepo: '该仓库已收录在自荐列表中，无需重复提交',
      errTaglineShort: '一句话定位至少需要 6 个字符',
      errHighlightsMin: '请至少填写 2 条核心亮点，且总长度不少于 20 个字符',
      showcaseTitle: '开发者自荐项目',
      launchBadge: '开发者自荐',
      emptyTitle: '暂无开发者自荐项目',
      emptyDesc: '成为第一位在 OpenWeekly 自荐开源作品的开发者，让更多开发者发现你的项目。',
      byAuthor: '作者',
      viewIssue: '查看投稿记录',
    },
  },
  en: {
    nav: {
      discover: 'Discover',
      issues: 'Issues',
      submit: 'Submit',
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
      rss: 'RSS',
    },
    home: {
      title: 'Discover Curated GitHub Projects',
      subtitle:
        'Daily tracking of fast-rising and all-time top GitHub open-source projects with dual leaderboards, multi-dimensional filters, and weekly archives.',
      collectedPrefix: '',
      collectedSuffix: 'projects',
      issuesPrefix: '',
      issuesSuffix: 'issues',
      snapshotDate: 'Snapshot',
      weeklyBadge: 'Weekly Update',
      publishedDate: 'Published',
      issueCountPrefix: 'Includes',
      issueCountSuffix: 'projects',
      lastSync: 'Last synced',
      viewIssue: 'View This Issue',
    },
    explorer: {
      boardGrowth: 'Rising Growth',
      boardStars: 'Top Stars',
      boardGrowthDesc: 'Ranked by 7-day star growth to surface fast-rising projects',
      boardStarsDesc: 'Ranked by all-time stars across open-source domains',
      searchPlaceholder: 'Search by project name, owner, or description…',
      clearSearch: 'Clear search',
      allProjectTypes: 'All Types',
      allLanguages: 'All Languages',
      languageAria: 'Filter by programming language',
      allCategories: 'All',
      allSubCategories: 'All',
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
      createdPrefix: 'Created',
      forksLabel: 'Forks',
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
    modals: {
      close: 'Close dialog',
      qrMissingPrefix: 'QR image not found yet. Place the file at',
      wechatPay: 'WeChat Pay',
      alipayPay: 'Alipay',
      copy: 'Copy',
      copied: 'Copied',
      rssTitle: 'Subscribe via RSS',
      rssDesc:
        'Copy the feed URL into any RSS reader (Follow, Inoreader, Feedly, NetNewsWire) to receive every new weekly issue automatically.',
      rssUrlLabel: 'Feed URL',
      rssQuickSubscribe: 'Quick Subscribe',
      rssViewRaw: 'View Raw XML',
    },
    submit: {
      title: 'Developer Submissions',
      subtitle:
        'Great open-source projects deserve visibility. Submit your public repository to get featured in Developer Submissions and synced to the discovery feed.',
      rulesTitle: 'Submission Criteria',
      rule1: 'Must be a public active GitHub repository with a standard open-source license',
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
      highlightsProgressPrefix: 'Current',
      highlightsLinesUnit: 'items',
      highlightsCharsUnit: 'chars',
      authorLabel: 'Developer GitHub Handle (optional)',
      authorPlaceholder: 'e.g. @yourname',
      submitIssueBtn: 'Submit via GitHub Issue',
      submitHint: 'Opens a pre-filled GitHub Issue to enter the review queue',
      copyPayloadBtn: 'Copy Submission',
      copiedPayloadBtn: 'Copied!',
      errInvalidRepo: 'Please enter a valid GitHub repo URL (e.g. https://github.com/owner/repo)',
      errDuplicateRepo: 'This repository is already featured in the list',
      errTaglineShort: 'Tagline must be at least 6 characters long',
      errHighlightsMin: 'Please provide at least 2 highlights (min 20 characters total)',
      showcaseTitle: 'Featured Developer Projects',
      launchBadge: 'Developer Pick',
      emptyTitle: 'No Developer Submissions Yet',
      emptyDesc: 'Be the first developer to submit your open-source project on OpenWeekly.',
      byAuthor: 'By',
      viewIssue: 'View Issue',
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
  if (title === '开发者首发' || title === '开发者自荐') {
    return 'Developer Pick';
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
