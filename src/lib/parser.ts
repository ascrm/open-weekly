import type {
  DiscoveredIssue,
  ParsedIssueResult,
  ParsedProject,
} from './types';

interface NormalizedRepo {
  owner: string;
  name: string;
  repoFullName: string;
  githubUrl: string;
}

const IGNORED_REPOS = new Set([
  'opengithubs/weekly',
  'opengithubs/monthly',
  'opengithubs/selectedcolumn',
  'opengithubs/summary2023',
  'opengithubs/github-daily-rank',
  'opengithubs/github-weekly-rank',
  'opengithubs/github-monthly-rank',
]);

export function normalizeGitHubRepo(rawUrl: string): NormalizedRepo | null {
  const cleaned = rawUrl.trim().replace(/[),.;]+$/, '');
  const match = cleaned.match(
    /^https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?$/i
  );
  if (!match) {
    return null;
  }

  const owner = match[1];
  const name = match[2];
  const repoFullName = `${owner}/${name}`.toLowerCase();

  if (
    owner.toLowerCase() === 'search' ||
    owner.toLowerCase() === 'topics' ||
    IGNORED_REPOS.has(repoFullName)
  ) {
    return null;
  }

  return {
    owner,
    name,
    repoFullName,
    githubUrl: `https://github.com/${owner}/${name}`,
  };
}

function stripMarkdownImages(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseWeeklyStars(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }
  const numMatch = raw.replace(/,/g, '').match(/(\d+)/);
  return numMatch ? Number(numMatch[1]) : null;
}

function normalizeStarsText(raw: string | undefined): string | null {
  if (!raw) {
    return null;
  }
  const cleaned = raw.replace(/⭐/g, '').trim();
  return cleaned || null;
}

function parseFormatA(markdown: string): ParsedIssueResult {
  const periodMatch = markdown.match(
    /(\d{4}\.\d{2}\.\d{2}-\d{4}\.\d{2}\.\d{2})\s*周榜排行/
  );
  const periodLabel = periodMatch ? periodMatch[1] : null;

  interface PartialRankItem {
    repo: NormalizedRepo;
    rank: number | null;
    starsText: string | null;
    weeklyStars: number | null;
    description: string;
    repoCreatedAt: string | null;
  }

  const map = new Map<string, PartialRankItem>();
  const orderedKeys: string[] = [];

  // 1. Parse Top 20 ranking table
  const tableRowRegex =
    /^\|\s*(\d+)\s*\|\s*\[([^\]]+)\]\((https?:\/\/github\.com\/[^\s)]+)\)\s*\|\s*([^|]+)\|\s*([^|]+)\|/gm;
  for (const match of markdown.matchAll(tableRowRegex)) {
    const rank = Number(match[1]);
    const repo = normalizeGitHubRepo(match[3]);
    if (!repo) {
      continue;
    }
    const existing = map.get(repo.repoFullName);
    if (!existing) {
      orderedKeys.push(repo.repoFullName);
      map.set(repo.repoFullName, {
        repo,
        rank: Number.isFinite(rank) ? rank : null,
        starsText: normalizeStarsText(match[4]),
        weeklyStars: parseWeeklyStars(match[5]),
        description: '',
        repoCreatedAt: null,
      });
    }
  }

  // 2. Parse <h3> detail sections
  const h3Regex = /<h3\b[^>]*>([\s\S]*?)<\/h3>/gi;
  const h3Matches = Array.from(markdown.matchAll(h3Regex));

  for (let i = 0; i < h3Matches.length; i++) {
    const current = h3Matches[i];
    const headingText = current[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const headingMatch = headingText.match(
      /^(\d+)\.\s*.*?(https?:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/
    );
    if (!headingMatch) {
      continue;
    }

    const rank = Number(headingMatch[1]);
    const repo = normalizeGitHubRepo(headingMatch[2]);
    if (!repo) {
      continue;
    }

    const bodyStart = (current.index ?? 0) + current[0].length;
    const nextStart =
      i + 1 < h3Matches.length ? (h3Matches[i + 1].index ?? markdown.length) : markdown.length;
    const sectionEndOffset = markdown.slice(bodyStart, nextStart).search(/\r?\n---\r?\n/);
    const body =
      sectionEndOffset === -1
        ? markdown.slice(bodyStart, nextStart)
        : markdown.slice(bodyStart, bodyStart + sectionEndOffset);

    const starsMatch = body.match(/总星标数量[：:]\s*([^\r\n]+)/);
    const weeklyMatch = body.match(/上周增长数量[：:]\s*([^\r\n]+)/);
    const createdMatch = body.match(/开源时间[：:]\s*(\d{4}-\d{2}-\d{2})/);
    const descMatch = body.match(/📝\s*项目描述[：:]\s*([^\r\n]*)/);

    const description = descMatch ? stripMarkdownImages(descMatch[1]) : '';
    const starsText = normalizeStarsText(starsMatch?.[1]);
    const weeklyStars = parseWeeklyStars(weeklyMatch?.[1]);
    const repoCreatedAt = createdMatch ? createdMatch[1] : null;

    const existing = map.get(repo.repoFullName);
    if (existing) {
      existing.rank = existing.rank ?? (Number.isFinite(rank) ? rank : null);
      existing.starsText = existing.starsText ?? starsText;
      existing.weeklyStars = existing.weeklyStars ?? weeklyStars;
      existing.repoCreatedAt = repoCreatedAt ?? existing.repoCreatedAt;
      if (description) {
        existing.description = description;
      }
    } else {
      orderedKeys.push(repo.repoFullName);
      map.set(repo.repoFullName, {
        repo,
        rank: Number.isFinite(rank) ? rank : null,
        starsText,
        weeklyStars,
        description,
        repoCreatedAt,
      });
    }
  }

  const projects: ParsedProject[] = orderedKeys
    .map((key) => map.get(key)!)
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))
    .map((item) => ({
      repoFullName: item.repo.repoFullName,
      name: item.repo.name,
      owner: item.repo.owner,
      githubUrl: item.repo.githubUrl,
      description: item.description,
      rank: item.rank,
      starsText: item.starsText,
      weeklyStars: item.weeklyStars,
      repoCreatedAt: item.repoCreatedAt,
      language: null,
      rawTags: [],
    }));

  return { periodLabel, projects };
}

function parseFormatB(markdown: string): ParsedIssueResult {
  const sectionRegex = /^##\s+(\d+)\.\s*([^\r\n]+)$/gm;
  const matches = Array.from(markdown.matchAll(sectionRegex));
  const projects: ParsedProject[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const rank = Number(current[1]);
    const titleLine = current[2].trim();
    if (titleLine.includes('更多Github开源项目')) {
      continue;
    }

    const bodyStart = (current.index ?? 0) + current[0].length;
    const nextStart =
      i + 1 < matches.length ? (matches[i + 1].index ?? markdown.length) : markdown.length;
    const body = markdown.slice(bodyStart, nextStart);

    const addrMatch = body.match(
      /\*\*项目地址\*\*[：:]\s*\[?(https?:\/\/github\.com\/[^\]\s)]+)/
    );
    if (!addrMatch) {
      continue;
    }

    const repo = normalizeGitHubRepo(addrMatch[1]);
    if (!repo || seen.has(repo.repoFullName)) {
      continue;
    }
    seen.add(repo.repoFullName);

    const starMatch =
      titleLine.match(/([\d.]+k?)\s*⭐/) ??
      body.match(/\*\*项目地址\*\*[^\r\n]*?([\d.]+k?)\s*⭐/);
    const createdMatch = body.match(/\*\*开源时间\*\*[：:]\s*(\d{4}-\d{2}-\d{2})/);
    const langMatch = body.match(/\*\*主要语言\*\*[：:]\s*\[([^\]]+)\]/);
    const reasonMatch = body.match(/\*\*推荐理由\*\*[：:]\s*([^\r\n]+)/);

    const rawTags: string[] = [];
    const catLine = body.match(/\*\*项目分类\*\*[：:]\s*([^\r\n]+)/)?.[1] ?? '';
    const tagLine = body.match(/\*\*项目标签\*\*[：:]\s*([^\r\n]+)/)?.[1] ?? '';
    for (const tagMatch of `${catLine} ${tagLine}`.matchAll(/\[([^[\]]+)\]/g)) {
      const label = tagMatch[1].trim();
      if (label && !label.startsWith('http')) {
        rawTags.push(label);
      }
    }

    projects.push({
      repoFullName: repo.repoFullName,
      name: repo.name,
      owner: repo.owner,
      githubUrl: repo.githubUrl,
      description: reasonMatch ? stripMarkdownImages(reasonMatch[1]) : '',
      rank: Number.isFinite(rank) ? rank : null,
      starsText: normalizeStarsText(starMatch?.[1]),
      weeklyStars: null,
      repoCreatedAt: createdMatch ? createdMatch[1] : null,
      language: langMatch ? langMatch[1].trim() : null,
      rawTags,
    });
  }

  return { periodLabel: null, projects };
}

export function parseWeeklyMarkdown(
  markdown: string,
  issue: DiscoveredIssue
): ParsedIssueResult {
  const looksLikeRankFormat =
    issue.sourceRepo === 'OpenGithubs/github-weekly-rank' ||
    markdown.includes('周榜排行') ||
    /<h3\b/i.test(markdown);

  const result = looksLikeRankFormat
    ? parseFormatA(markdown)
    : parseFormatB(markdown);

  if (result.projects.length === 0) {
    throw new Error(
      `未能从周刊 ${issue.sourceRepo}/${issue.sourcePath} 解析出任何项目，可能格式已变更`
    );
  }

  return result;
}
