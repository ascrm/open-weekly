import type { DiscoveredIssue } from './types';

const WEEKLY_README_URL =
  'https://raw.githubusercontent.com/OpenGithubs/weekly/main/Readme.md';
const WEEKLY_RANK_TREE_URL =
  'https://api.github.com/repos/OpenGithubs/github-weekly-rank/git/trees/main?recursive=1';

interface GitTreeEntry {
  path: string;
  type: string;
  size?: number;
}

interface GitTreeResponse {
  tree?: GitTreeEntry[];
}

async function fetchGitHub(url: string, accept?: string): Promise<Response> {
  const headers: Record<string, string> = {
    'User-Agent': 'open-githubs-weekly-hub',
  };
  if (accept) {
    headers.Accept = accept;
  }
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
}

function buildRawUrl(repo: string, filePath: string): string {
  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://raw.githubusercontent.com/${repo}/main/${encodedPath}`;
}

function buildBlobUrl(repo: string, filePath: string): string {
  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://github.com/${repo}/blob/main/${encodedPath}`;
}

function parseIssueMetaFromPath(
  sourceRepo: string,
  sourcePath: string,
  yearHint: number | null,
  monthHint: number | null,
  weekHint: number | null
): DiscoveredIssue | null {
  const normalizedPath = sourcePath.replace(/^\/+/, '');
  const fileName = normalizedPath.split('/').pop() ?? '';

  if (
    !normalizedPath.endsWith('.md') ||
    fileName.toLowerCase() === 'readme.md' ||
    normalizedPath === '2025/01.md' ||
    normalizedPath === '2024/5月第一周.md'
  ) {
    return null;
  }

  // Modern format: YYYY/MM/YYYYMMDD.md or 2024/01/1.13-1.19.md
  const datedMatch = normalizedPath.match(
    /^(\d{4})\/(\d{2})\/(\d{4})(\d{2})(\d{2})\.md$/
  );
  if (datedMatch) {
    const [, year, month, , , day] = datedMatch;
    const publishedDate = `${year}-${month}-${day}`;
    const weekNumber = weekHint ?? Math.ceil(Number(day) / 7);
    const title = `${year}年${Number(month)}月第${weekNumber}周`;
    return {
      issueKey: publishedDate,
      title,
      publishedDate,
      sourceRepo,
      sourcePath: normalizedPath,
      sourceUrl: buildBlobUrl(sourceRepo, normalizedPath),
      rawUrl: buildRawUrl(sourceRepo, normalizedPath),
    };
  }

  // Legacy format: 2024/8月第三周.md
  const legacyMatch = normalizedPath.match(/^(\d{4})\/(\d{1,2})月第([一二三四五1-5])周\.md$/);
  if (legacyMatch) {
    const chineseWeekMap: Record<string, number> = {
      一: 1,
      二: 2,
      三: 3,
      四: 4,
      五: 5,
    };
    const year = Number(legacyMatch[1]);
    const month = Number(legacyMatch[2]);
    const week = chineseWeekMap[legacyMatch[3]] ?? Number(legacyMatch[3]) ?? 1;
    const approxDay = Math.min(28, (week - 1) * 7 + 5);
    const monthStr = String(month).padStart(2, '0');
    const dayStr = String(approxDay).padStart(2, '0');
    return {
      issueKey: `${year}-${monthStr}-w${week}`,
      title: `${year}年${month}月第${week}周`,
      publishedDate: `${year}-${monthStr}-${dayStr}`,
      sourceRepo,
      sourcePath: normalizedPath,
      sourceUrl: buildBlobUrl(sourceRepo, normalizedPath),
      rawUrl: buildRawUrl(sourceRepo, normalizedPath),
    };
  }

  if (yearHint && monthHint && weekHint) {
    const approxDay = Math.min(28, (weekHint - 1) * 7 + 5);
    const monthStr = String(monthHint).padStart(2, '0');
    const dayStr = String(approxDay).padStart(2, '0');
    return {
      issueKey: `${yearHint}-${monthStr}-w${weekHint}`,
      title: `${yearHint}年${monthHint}月第${weekHint}周`,
      publishedDate: `${yearHint}-${monthStr}-${dayStr}`,
      sourceRepo,
      sourcePath: normalizedPath,
      sourceUrl: buildBlobUrl(sourceRepo, normalizedPath),
      rawUrl: buildRawUrl(sourceRepo, normalizedPath),
    };
  }

  return null;
}

function parseReadmeIssues(readme: string): DiscoveredIssue[] {
  const issues: DiscoveredIssue[] = [];
  let currentYear: number | null = null;

  for (const line of readme.split(/\r?\n/)) {
    const yearMatch = line.match(/>\s*(\d{4})年度/);
    if (yearMatch) {
      currentYear = Number(yearMatch[1]);
      continue;
    }

    const rowMatch = line.match(/^\|\s*\*\*(\d{1,2})月\*\*\s*\|(.+)$/);
    if (!rowMatch) {
      continue;
    }

    const currentMonth = Number(rowMatch[1]);
    const cells = rowMatch[2].split('|').slice(0, 4);

    cells.forEach((cell, index) => {
      const weekHint = index + 1;
      let sourceRepo: string | null = null;
      let sourcePath: string | null = null;

      // Cross-repo link (supports /blob/ and /edit/ typos and nested link typos)
      const crossRepoMatch = cell.match(
        /https:\/\/github\.com\/OpenGithubs\/(weekly|github-weekly-rank)\/(?:blob|edit)\/main\/([^)\s]+\.md)/
      );
      if (crossRepoMatch) {
        sourceRepo = `OpenGithubs/${crossRepoMatch[1]}`;
        sourcePath = decodeURIComponent(crossRepoMatch[2]);
      } else {
        const relativeMatch = cell.match(/\((\d{4}\/[^)\s]+\.md)\)/);
        if (relativeMatch) {
          sourceRepo = 'OpenGithubs/weekly';
          sourcePath = decodeURIComponent(relativeMatch[1]);
        }
      }

      if (!sourceRepo || !sourcePath) {
        return;
      }

      const meta = parseIssueMetaFromPath(
        sourceRepo,
        sourcePath,
        currentYear,
        currentMonth,
        weekHint
      );
      if (meta) {
        issues.push(meta);
      }
    });
  }

  return issues;
}

export async function discoverIssues(): Promise<DiscoveredIssue[]> {
  const issueMap = new Map<string, DiscoveredIssue>();

  // 1. Primary index: OpenGithubs/weekly/Readme.md
  const readmeRes = await fetchGitHub(WEEKLY_README_URL);
  if (!readmeRes.ok) {
    throw new Error(`获取 OpenGithubs/weekly Readme.md 失败: HTTP ${readmeRes.status}`);
  }
  const readmeText = await readmeRes.text();
  for (const issue of parseReadmeIssues(readmeText)) {
    if (!issueMap.has(issue.issueKey)) {
      issueMap.set(issue.issueKey, issue);
    }
  }

  // 2. Timely supplement: OpenGithubs/github-weekly-rank file tree
  const treeRes = await fetchGitHub(
    WEEKLY_RANK_TREE_URL,
    'application/vnd.github+json'
  );
  if (treeRes.ok) {
    const treeData = (await treeRes.json()) as GitTreeResponse;
    for (const entry of treeData.tree ?? []) {
      if (entry.type !== 'blob' || (entry.size ?? 0) < 100) {
        continue;
      }
      if (!/^\d{4}\/\d{2}\/\d{8}\.md$/.test(entry.path)) {
        continue;
      }
      const meta = parseIssueMetaFromPath(
        'OpenGithubs/github-weekly-rank',
        entry.path,
        null,
        null,
        null
      );
      if (meta && !issueMap.has(meta.issueKey)) {
        issueMap.set(meta.issueKey, meta);
      }
    }
  } else if (issueMap.size === 0) {
    throw new Error(`获取周刊目录失败: HTTP ${treeRes.status}`);
  }

  return Array.from(issueMap.values()).sort(
    (a, b) =>
      b.publishedDate.localeCompare(a.publishedDate) ||
      b.issueKey.localeCompare(a.issueKey)
  );
}

export async function fetchIssueMarkdown(issue: DiscoveredIssue): Promise<string> {
  const res = await fetchGitHub(issue.rawUrl);
  if (!res.ok) {
    throw new Error(
      `获取周刊文件失败 (${issue.sourceRepo}/${issue.sourcePath}): HTTP ${res.status}`
    );
  }
  const content = await res.text();
  if (!content.trim()) {
    throw new Error(`周刊文件内容为空 (${issue.sourceRepo}/${issue.sourcePath})`);
  }
  return content;
}
