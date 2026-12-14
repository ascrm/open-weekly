import { classifyProjectDetail } from '../src/lib/classifier';
import { normalizeGitHubRepo } from '../src/lib/parser';
import {
  formatStarsText,
  getTodayDateCST,
} from '../src/lib/snapshot-collector';
import {
  getSubmissions,
  readStore,
  saveStore,
  saveSubmissions,
} from '../src/lib/storage';
import { translateToChinese } from '../src/lib/translator';
import { CATEGORIES, type Category, type Submission } from '../src/lib/types';

interface GitHubRepoInfo {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count?: number;
  language: string | null;
  topics?: string[];
  created_at: string;
  private: boolean;
  archived: boolean;
  license: { spdx_id?: string | null; name?: string | null } | null;
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'open-githubs-weekly-hub',
    Accept: 'application/vnd.github+json',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function extractSection(body: string, heading: string): string {
  const regex = new RegExp(
    `###\\s+${heading}\\s*\\r?\\n([\\s\\S]*?)(?=\\r?\\n###\\s+|$)`,
    'i'
  );
  const match = body.match(regex);
  if (!match) {
    return '';
  }
  const value = match[1].trim();
  return value === '_No response_' ? '' : value;
}

function parseCategory(raw: string, fallbackInput: {
  repoFullName: string;
  description: string;
  language: string | null;
  topics: string[];
}): Category {
  const trimmed = raw.trim();
  if ((CATEGORIES as readonly string[]).includes(trimmed)) {
    return trimmed as Category;
  }
  return classifyProjectDetail({
    repoFullName: fallbackInput.repoFullName,
    description: fallbackInput.description,
    language: fallbackInput.language,
    rawTags: fallbackInput.topics,
  }).category;
}

async function loadIssuePayload(): Promise<{
  body: string;
  author: string;
  issueNumber: number | null;
  issueUrl: string | null;
}> {
  const argIdx = process.argv.indexOf('--issue-number');
  const cliIssueNumber = argIdx !== -1 ? Number(process.argv[argIdx + 1]) : NaN;
  const envIssueNumber = Number(process.env.ISSUE_NUMBER);
  const issueNumber = Number.isFinite(cliIssueNumber)
    ? cliIssueNumber
    : Number.isFinite(envIssueNumber)
      ? envIssueNumber
      : null;

  if (process.env.ISSUE_BODY?.trim()) {
    return {
      body: process.env.ISSUE_BODY,
      author: process.env.ISSUE_AUTHOR?.trim() || 'community',
      issueNumber,
      issueUrl: process.env.ISSUE_URL?.trim() || null,
    };
  }

  const repo = process.env.GITHUB_REPOSITORY?.trim();
  if (!repo || !issueNumber) {
    throw new Error('缺少 ISSUE_BODY 或 GITHUB_REPOSITORY / issueNumber 参数');
  }

  const res = await fetch(
    `https://api.github.com/repos/${repo}/issues/${issueNumber}`,
    { headers: getHeaders() }
  );
  if (!res.ok) {
    throw new Error(`获取 Issue #${issueNumber} 失败: HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    body?: string | null;
    user?: { login?: string };
    html_url?: string;
  };
  return {
    body: data.body ?? '',
    author: data.user?.login ?? 'community',
    issueNumber,
    issueUrl: data.html_url ?? null,
  };
}

async function main(): Promise<void> {
  const payload = await loadIssuePayload();
  const repoRaw = extractSection(payload.body, '仓库地址');
  const normalized = normalizeGitHubRepo(repoRaw);
  if (!normalized) {
    throw new Error(`无效的 GitHub 仓库地址: "${repoRaw}"`);
  }

  const repoRes = await fetch(
    `https://api.github.com/repos/${normalized.owner}/${normalized.name}`,
    { headers: getHeaders() }
  );
  if (!repoRes.ok) {
    throw new Error(`查询仓库 ${normalized.repoFullName} 失败: HTTP ${repoRes.status}`);
  }
  const repoInfo = (await repoRes.json()) as GitHubRepoInfo;

  if (repoInfo.private || repoInfo.archived) {
    throw new Error(`仓库 ${repoInfo.full_name} 非公开活跃仓库，无法收录`);
  }
  if (!repoInfo.license?.spdx_id || repoInfo.license.spdx_id === 'NOASSERTION') {
    throw new Error(`仓库 ${repoInfo.full_name} 缺少明确的开源协议 (License)`);
  }

  const rawTagline =
    extractSection(payload.body, '一句话定位') ||
    (repoInfo.description ?? '').trim();
  if (!rawTagline || rawTagline.length < 6) {
    throw new Error(`仓库 ${repoInfo.full_name} 一句话定位至少需要 6 个字符`);
  }

  const highlightsRaw = extractSection(payload.body, '核心亮点');
  const highlights = highlightsRaw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.\s]+/, '').trim())
    .filter(Boolean);
  if (highlights.length < 2 || highlights.join('').length < 20) {
    throw new Error(`仓库 ${repoInfo.full_name} 请至少填写 2 条核心亮点，且总长度不少于 20 个字符`);
  }

  const rawAuthor = extractSection(payload.body, '开发者 GitHub');
  const authorGithub =
    rawAuthor && rawAuthor !== '未填写'
      ? `@${rawAuthor.replace(/^@/, '')}`
      : `@${payload.author.replace(/^@/, '')}`;

  const rawCategory = extractSection(payload.body, '所属分类');
  const classified = classifyProjectDetail({
    repoFullName: repoInfo.full_name.toLowerCase(),
    description: `${rawTagline} ${repoInfo.description ?? ''}`,
    language: repoInfo.language,
    rawTags: repoInfo.topics ?? [],
  });
  const category = parseCategory(rawCategory, {
    repoFullName: repoInfo.full_name.toLowerCase(),
    description: `${rawTagline} ${repoInfo.description ?? ''}`,
    language: repoInfo.language,
    topics: repoInfo.topics ?? [],
  });
  const subCategory =
    category === classified.category ? classified.subCategory : null;

  const taglineZh = await translateToChinese(rawTagline);
  const today = getTodayDateCST();
  const starsText = formatStarsText(repoInfo.stargazers_count);
  const repoFullName = repoInfo.full_name.toLowerCase();

  // 1. Upsert into data/submissions.json
  const submissions = getSubmissions().filter(
    (item) =>
      item.repoFullName !== repoFullName &&
      !(item.repoId != null && item.repoId === repoInfo.id)
  );
  const newSubmission: Submission = {
    id: `sub-${Date.now()}`,
    repoId: repoInfo.id,
    repoFullName,
    name: repoInfo.name,
    owner: repoInfo.owner.login,
    githubUrl: repoInfo.html_url,
    tagline: rawTagline,
    taglineZh,
    highlights,
    category,
    authorGithub,
    starsText,
    language: repoInfo.language,
    license: repoInfo.license.spdx_id,
    submittedAt: today,
    issueNumber: payload.issueNumber,
    issueUrl: payload.issueUrl,
  };
  saveSubmissions([newSubmission, ...submissions]);

  // 2. Also upsert into data/projects.json so it appears on the main discovery feed
  const store = readStore();
  const existing = store.projects.find(
    (p) =>
      p.repoFullName === repoFullName ||
      (p.repoId != null && p.repoId === repoInfo.id)
  );
  const restProjects = store.projects.filter(
    (p) =>
      p.repoFullName !== repoFullName &&
      !(p.repoId != null && p.repoId === repoInfo.id)
  );

  const hasWeeklyOrigin =
    Boolean(existing?.latestIssueKey) &&
    existing?.latestIssueKey !== 'community-launch';

  store.projects = [
    {
      repoId: repoInfo.id,
      repoFullName,
      name: repoInfo.name,
      owner: repoInfo.owner.login,
      githubUrl: repoInfo.html_url,
      description: rawTagline,
      descriptionZh: taglineZh,
      category,
      subCategory,
      projectType: classified.projectType,
      latestIssueKey: hasWeeklyOrigin
        ? existing!.latestIssueKey
        : 'community-launch',
      latestIssueTitle: hasWeeklyOrigin
        ? existing!.latestIssueTitle
        : '开发者自荐',
      firstCollectedAt: existing?.firstCollectedAt ?? today,
      lastCollectedAt: today,
      stars: repoInfo.stargazers_count,
      starsText,
      forks: repoInfo.forks_count ?? existing?.forks ?? null,
      weeklyStars: existing?.weeklyStars ?? null,
      repoCreatedAt: repoInfo.created_at ? repoInfo.created_at.slice(0, 10) : null,
      language: repoInfo.language,
    },
    ...restProjects,
  ];
  saveStore(store);

  console.log(
    `[SUCCESS] 已审核收录开发者自荐项目 ${repoInfo.full_name}（分类: ${category}，协议: ${repoInfo.license.spdx_id}）`
  );
}

main().catch((error) => {
  console.error('[FAILED]', error);
  process.exitCode = 1;
});
