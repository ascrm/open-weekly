# OpenWeekly · GitHub 精选开源项目发现平台

一个基于 Next.js + TypeScript + Tailwind CSS 构建的开源项目发现平台，支持柔和暗色与亮色主题切换、中英文界面切换、多维榜单、开发者首发自荐、社群与赞赏弹窗以及历史周刊归档。

## 核心特性

- **自建快照 + 平滑过渡采集**：每日通过 GitHub Search / GraphQL API 采集候选仓库 Star 快照，积累满 7 天后自动计算周增 Star 生成独立周榜；冷启动期自动降级使用外部索引补齐数据。
- **多维开源榜单（`/rankings`）**：提供 **黑马榜**（近 30 天新锐高星项目）、**语言分榜**（按主流编程语言聚合）与 **AI 精选**（聚焦 AI Agent 与大模型生态）。
- **开发者首发与自荐通道（`/submit`）**：独立开发者可通过站内表单或 GitHub Issue 模板自荐开源项目；维护者打上 `approved` 标签后由 GitHub Actions 自动校验开源协议并收录上线。
- **社区与赞赏入口**：支持从顶部导航栏和页脚打开交流群二维码与赞赏支持弹窗。
- **独立 JSON 数据存储**：使用 `data/*.json` 与 `data/snapshots/*.json` 持久化存储项目、周刊、榜单、自荐投稿、导入日志与每日快照。

## 社区与赞赏配置

1. 编辑 [src/config/site.ts](src/config/site.ts)：
   - 填写 `githubRepo`（例如 `yourname/your-repo`），用于承接 `/submit` 页面跳转到 GitHub Issue 提交。
   - 填写 `community.contactValue`（群主微信号）及群介绍文案。
   - 如需外链赞赏，可填写 `sponsor.externalUrl`。
2. 将对应二维码图片放入 `public/images/`：
   - `public/images/community-qr.png`（交流群二维码）
   - `public/images/sponsor-wechat.png`（微信赞赏码）
   - `public/images/sponsor-alipay.png`（支付宝赞赏码）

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
- `.github/workflows/weekly-sync.yml`：每周一 UTC `00:30`（北京时间 `08:30`）执行 `npm run sync`，支持手动触发。
- `.github/workflows/approve-submission.yml`：当自荐 Issue 被打上 `approved` 标签时自动校验并收录至 `data/submissions.json` 与 `data/projects.json`。
