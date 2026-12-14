const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://open-weekly.vercel.app');

export const SITE_CONFIG = {
  siteUrl: rawSiteUrl.replace(/\/+$/, ''),
  // 配置承载自荐 Issue 的 GitHub 仓库（格式：owner/repo）
  githubRepo:
    process.env.NEXT_PUBLIC_GITHUB_REPO?.trim() || 'ascrm/open-weekly',
  community: {
    enabled: false,
    nameZh: 'OpenWeekly 开源交流群',
    nameEn: 'OpenWeekly Community Group',
    descZh: '欢迎关注开源项目与独立开发的同学进群交流、分享项目或参与每周讨论。',
    descEn: 'Join our community group to discuss trending open-source projects and indie builds.',
    qrImage: '/images/community-qr.png',
    contactLabelZh: '群主微信号',
    contactLabelEn: 'WeChat ID',
    contactValue: '',
    noteZh: '添加好友请备注「开源社区」，通过后拉你进群。',
    noteEn: 'Mention "OpenWeekly" when adding to receive the group invite.',
  },
  sponsor: {
    titleZh: '赞赏支持',
    titleEn: 'Support OpenWeekly',
    descZh: '如果这个项目发现站对你有帮助，欢迎请作者喝杯咖啡，支持项目持续维护与更新。',
    descEn: 'If OpenWeekly helps you discover great open-source projects, consider buying us a coffee.',
    wechatQrImage: '/images/sponsor-wechat.png',
    alipayQrImage: '/images/sponsor-alipay.png',
    externalUrl: '',
    externalLabelZh: '前往爱发电支持',
    externalLabelEn: 'Support on External Page',
  },
} as const;
