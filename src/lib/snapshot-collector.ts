import { buildAndSaveRankings } from './rankings-builder';
import { readStore, saveStore, getSnapshotIndex, readDailySnapshot, saveDailySnapshot } from './storage';
import type {
  DailySnapshot,
  DiscoveredIssue,
  ParsedIssueResult,
  ParsedProject,
  RankingsData,
  RepoSnapshotEntry,
} from './types';

const GITHUB_SEARCH_API = 'https://api.github.com/search/repositories';
const GITHUB_GRAPHQL_API = 'https://api.github.com/graphql';

interface SearchApiRepo {
  full_name: string;
  name: string;
  owner: { login: string };
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  created_at: string;
}

interface SearchApiResponse {
  items?: SearchApiRepo[];
}

function getGitHubHeaders(accept = 'application/vnd.github+json'): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'open-githubs-weekly-hub',
    Accept: accept,
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getTodayDateCST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function daysAgoDate(baseDate: string, days: number): string {
  const d = new Date(`${baseDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function dateDiffDays(laterDate: string, earlierDate: string): number {
  const a = new Date(`${laterDate}T00:00:00Z`).getTime();
  const b = new Date(`${earlierDate}T00:00:00Z`).getTime();
  return Math.round((a - b) / (24 * 60 * 60 * 1000));
}

export function formatStarsText(stars: number): string {
  if (stars >= 1000) {
    const val = (stars / 1000).toFixed(1).replace(/\.0$/, '');
    return `${val}k`;
  }
  return String(stars);
}

async function fetchSearchRepos(query: string, perPage = 50): Promise<RepoSnapshotEntry[]> {
  const url = `${GITHUB_SEARCH_API}?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`;
  const res = await fetch(url, {
    headers: getGitHubHeaders(),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`GitHub Search API 失败 (${query}): HTTP ${res.status}`);
  }
  const data = (await res.json()) as SearchApiResponse;
  return (data.items ?? []).map((item) => ({
    repoFullName: item.full_name.toLowerCase(),
    name: item.name,
    owner: item.owner.login,
    githubUrl: item.html_url,
    description: (item.description ?? '').trim(),
    stars: item.stargazers_count,
    forks: item.forks_count,
    language: item.language ?? null,
    topics: Array.isArray(item.topics) ? item.topics : [],
    createdAt: item.created_at ? item.created_at.slice(0, 10) : null,
  }));
}

async function fetchTrackedReposViaGraphQL(
  repoPairs: Array<{ owner: string; name: string }>
): Promise<RepoSnapshotEntry[]> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token || repoPairs.length === 0) {
    return [];
  }

  const results: RepoSnapshotEntry[] = [];
  const batchSize = 40;

  for (let i = 0; i < repoPairs.length; i += batchSize) {
    const batch = repoPairs.slice(i, i + batchSize);
    const fields = batch
      .map(
        (repo, idx) =>
          `r${idx}: repository(owner: ${JSON.stringify(repo.owner)}, name: ${JSON.stringify(repo.name)}) { nameWithOwner name owner { login } url description stargazerCount forkCount primaryLanguage { name } createdAt repositoryTopics(first: 10) { nodes { topic { name } } } }`
      )
      .join('\n');

    const res = await fetch(GITHUB_GRAPHQL_API, {
      method: 'POST',
      headers: {
        ...getGitHubHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: `query { ${fields} }` }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      continue;
    }

    const json = (await res.json()) as {
      data?: Record<
        string,
        {
          nameWithOwner: string;
          name: string;
          owner: { login: string };
          url: string;
          description: string | null;
          stargazerCount: number;
          forkCount: number;
          primaryLanguage: { name: string } | null;
          createdAt: string;
          repositoryTopics: { nodes: Array<{ topic: { name: string } }> };
        } | null
      >;
    };

    for (const repo of Object.values(json.data ?? {})) {
      if (!repo) {
        continue;
      }
      results.push({
        repoFullName: repo.nameWithOwner.toLowerCase(),
        name: repo.name,
        owner: repo.owner.login,
        githubUrl: repo.url,
        description: (repo.description ?? '').trim(),
        stars: repo.stargazerCount,
        forks: repo.forkCount,
        language: repo.primaryLanguage?.name ?? null,
        topics: repo.repositoryTopics.nodes.map((n) => n.topic.name),
        createdAt: repo.createdAt ? repo.createdAt.slice(0, 10) : null,
      });
    }
  }

  return results;
}

export async function collectDailySnapshot(): Promise<{
  snapshot: DailySnapshot;
  enrichedProjects: number;
  rankings: RankingsData;
}> {
  const today = getTodayDateCST();
  const queries = [
    `created:>${daysAgoDate(today, 14)} stars:>100`,
    `created:>${daysAgoDate(today, 90)} stars:>500`,
    `pushed:>${daysAgoDate(today, 7)} stars:>2000`,
  ];

  const repoMap = new Map<string, RepoSnapshotEntry>();
  for (const q of queries) {
    const entries = await fetchSearchRepos(q, 50);
    for (const entry of entries) {
      if (!repoMap.has(entry.repoFullName)) {
        repoMap.set(entry.repoFullName, entry);
      }
    }
  }

  // Enrich with existing tracked projects when GITHUB_TOKEN is available
  const store = readStore();
  const missingTracked = store.projects
    .filter((p) => !repoMap.has(p.repoFullName))
    .map((p) => ({ owner: p.owner, name: p.name }));

  if (missingTracked.length > 0 && process.env.GITHUB_TOKEN?.trim()) {
    const trackedEntries = await fetchTrackedReposViaGraphQL(missingTracked);
    for (const entry of trackedEntries) {
      if (!repoMap.has(entry.repoFullName)) {
        repoMap.set(entry.repoFullName, entry);
      }
    }
  }

  const repos = Array.from(repoMap.values()).sort((a, b) => b.stars - a.stars);
  const snapshot: DailySnapshot = {
    date: today,
    capturedAt: new Date().toISOString(),
    repoCount: repos.length,
    repos,
  };

  saveDailySnapshot(snapshot);

  // Opportunistically backfill missing language field on existing projects
  let enrichedProjects = 0;
  for (const project of store.projects) {
    if (!project.language) {
      const match = repoMap.get(project.repoFullName);
      if (match?.language) {
        project.language = match.language;
        enrichedProjects += 1;
      }
    }
  }
  if (enrichedProjects > 0) {
    saveStore(store);
  }

  const rankings = await buildAndSaveRankings(snapshot);
  return { snapshot, enrichedProjects, rankings };
}

export function findWeeklyBaseline(latestDate: string): DailySnapshot | null {
  const index = getSnapshotIndex();
  let bestDate: string | null = null;
  let bestDistance = Number.MAX_SAFE_INTEGER;

  for (const item of index) {
    const diff = dateDiffDays(latestDate, item.date);
    if (diff >= 6 && diff <= 10) {
      const distance = Math.abs(diff - 7);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestDate = item.date;
      }
    }
  }

  return bestDate ? readDailySnapshot(bestDate) : null;
}

export function buildSelfWeeklyIssue(topN = 20): {
  issue: DiscoveredIssue;
  parsed: ParsedIssueResult;
} | null {
  const index = getSnapshotIndex();
  if (index.length === 0) {
    return null;
  }

  const latestMeta = index[0];
  const latest = readDailySnapshot(latestMeta.date);
  const baseline = findWeeklyBaseline(latestMeta.date);

  if (!latest || !baseline) {
    return null;
  }

  const baselineMap = new Map(
    baseline.repos.map((repo) => [repo.repoFullName, repo])
  );

  const candidates: Array<{ entry: RepoSnapshotEntry; weeklyStars: number }> = [];
  for (const entry of latest.repos) {
    const prev = baselineMap.get(entry.repoFullName);
    let weeklyStars: number | null = null;
    if (prev) {
      weeklyStars = entry.stars - prev.stars;
    } else if (entry.createdAt && entry.createdAt >= baseline.date) {
      weeklyStars = entry.stars;
    }

    if (weeklyStars !== null && weeklyStars > 0) {
      candidates.push({ entry, weeklyStars });
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort(
    (a, b) => b.weeklyStars - a.weeklyStars || b.entry.stars - a.entry.stars
  );

  const top = candidates.slice(0, topN);
  const [year, month, day] = latest.date.split('-');
  const weekNumber = Math.ceil(Number(day) / 7);

  const issue: DiscoveredIssue = {
    issueKey: latest.date,
    title: `${year}年${Number(month)}月第${weekNumber}周`,
    publishedDate: latest.date,
    sourceRepo: 'self-snapshot',
    sourcePath: `data/snapshots/${latest.date}.json`,
    sourceUrl: '',
    rawUrl: '',
  };

  const projects: ParsedProject[] = top.map(({ entry, weeklyStars }, idx) => ({
    repoFullName: entry.repoFullName,
    name: entry.name,
    owner: entry.owner,
    githubUrl: entry.githubUrl,
    description: entry.description,
    rank: idx + 1,
    starsText: formatStarsText(entry.stars),
    weeklyStars,
    repoCreatedAt: entry.createdAt,
    language: entry.language,
    rawTags: entry.topics,
  }));

  const periodLabel = `${baseline.date.replace(/-/g, '.')}-${latest.date.replace(/-/g, '.')}`;
  return {
    issue,
    parsed: { periodLabel, projects },
  };
}
