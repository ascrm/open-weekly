# OpenWeekly · GitHub 精选开源项目发现平台

一个基于 Next.js + TypeScript + Tailwind CSS 构建的开源项目发现平台，支持柔和暗色与亮色主题切换、中英文界面切换、双榜单筛选、开发者自荐、赞赏弹窗、RSS 订阅以及历史周刊归档。

## 核心特性

- **自建快照 + 平滑过渡采集**：每日通过 GitHub Search / GraphQL API 采集候选仓库 Star 快照，积累满 7 天后自动计算周增 Star 生成独立周榜；冷启动期自动降级使用外部索引补齐数据。
- **首页双榜单 + 多维精细筛选（`/`）**：整合 **增长榜**（按近 7 天新增 Star 排行）与 **总星榜**（按历史累计 Star 数排行），支持按项目形态（实战项目 / 合集教程）、编程语言、一级/二级技术领域与关键词组合筛选，且筛选条件实时同步到 URL 便于分享。
- **开发者自荐通道（`/submit`）**：独立开发者可通过站内表单或 GitHub Issue 模板自荐开源项目；维护者打上 `approved` 标签后由 GitHub Actions 自动校验开源协议与内容规范、收录上线并自动打标闭单。
- **SEO 与 RSS 订阅**：提供独立页面 Metadata、`/sitemap.xml`、`/robots.txt` 与 `/feed.xml` RSS 订阅源。
- **独立 JSON 数据存储**：使用 `data/*.json` 与 `data/snapshots/*.json` 持久化存储项目、周刊、榜单、自荐投稿、导入日志与每日快照。

## 站点与赞赏配置

1. 编辑 [src/config/site.ts](src/config/site.ts)（也可通过环境变量 `NEXT_PUBLIC_SITE_URL`、`NEXT_PUBLIC_GITHUB_REPO` 覆盖）：
   - `siteUrl`：站点部署域名，用于生成 `sitemap.xml`、`robots.txt` 与 RSS 链接。
   - `githubRepo`：用于承接 `/submit` 页面跳转到 GitHub Issue 提交。
   - `community.enabled`：默认 `false`（隐藏社区入口），待准备好群二维码与 `community.contactValue` 后可设为 `true` 开启。
   - `sponsor.externalUrl`：如需外链赞赏，可填写对应链接。
2. 将赞赏或社群二维码图片放入 `public/images/`：
   - `public/images/sponsor-wechat.png`（微信赞赏码）
   - `public/images/sponsor-alipay.png`（支付宝赞赏码）
   - `public/images/community-qr.png`（开启社区入口后使用）

## 本地开发与同步命令

```bash
# 1. 安装依赖
npm install

# 2. 采集当日 GitHub Star 快照并生成多维榜单
npm run snapshot

# 3. 同步最新一期周刊（优先使用自建 7 天快照差值，不足 7 天时自动回退）
npm run sync

# 4. 补充翻译已有项目的中文简介
npm run sync -- --translate-missing

# 5. 审核收录指定编号的自荐 Issue（可选）
npm run approve-submission -- --issue-number 1

# 6. 启动本地开发服务器
npm run dev

# 7. 生产构建与启动
npm run build
npm run start
```

> 可选环境变量：`GITHUB_TOKEN`。配置后可解锁 GraphQL 批量追踪已有项目并提升 GitHub API 请求配额。

## GitHub Actions 自动工作流

- `.github/workflows/daily-snapshot.yml`：每日 UTC `00:15`（北京时间 `08:15`）采集仓库 Star 快照并更新 `data/rankings.json`。
- `.github/workflows/weekly-sync.yml`：每周一 UTC `00:30`（北京时间 `08:30`）先刷新当日快照再执行 `npm run sync`，支持手动触发。
- `.github/workflows/approve-submission.yml`：当带有 `submission` 标签的自荐 Issue 被打上 `approved` 标签时自动校验并收录至 `data/submissions.json` 与 `data/projects.json`，完成后自动打上 `published` 标签并关闭工单。
