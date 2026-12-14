import { classifyProjectDetail } from './classifier';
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
  id: number;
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

export function parseStarsText(raw: string | null | undefined): number | null {
  if (!raw) {
    return null;
  }
  const cleaned = raw.replace(/,/g, '').trim().toLowerCase();
  const kMatch = cleaned.match(/^([\d.]+)\s*k$/);
  if (kMatch) {
    const num = Number(kMatch[1]);
    return Number.isFinite(num) ? Math.round(num * 1000) : null;
  }
  const numMatch = cleaned.match(/^(\d+)$/);
  if (numMatch) {
    const num = Number(numMatch[1]);
    return Number.isFinite(num) ? num : null;
  }
  return null;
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
    repoId: item.id,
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
          `r${idx}: repository(owner: ${JSON.stringify(repo.owner)}, name: ${JSON.stringify(repo.name)}) { databaseId nameWithOwner name owner { login } url description stargazerCount forkCount primaryLanguage { name } createdAt repositoryTopics(first: 10) { nodes { topic { name } } } }`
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
      console.warn(
        `[snapshot-collector] GraphQL batch failed: HTTP ${res.status}`
      );
      continue;
    }

    const json = (await res.json()) as {
      errors?: Array<{ message?: string }>;
      data?: Record<
        string,
        {
          databaseId: number | null;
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

    if (Array.isArray(json.errors) && json.errors.length > 0) {
      console.warn(
        `[snapshot-collector] GraphQL partial errors: ${json.errors
          .map((e) => e.message ?? 'unknown')
          .join('; ')}`
      );
    }

    for (const repo of Object.values(json.data ?? {})) {
      if (!repo) {
        continue;
      }
      results.push({
        repoId: repo.databaseId,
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
  const repoIdToKey = new Map<number, string>();

  function upsertSnapshotEntry(entry: RepoSnapshotEntry): void {
    const existingKeyById =
      entry.repoId != null ? repoIdToKey.get(entry.repoId) : undefined;
    if (existingKeyById) {
      return;
    }
    if (!repoMap.has(entry.repoFullName)) {
      repoMap.set(entry.repoFullName, entry);
      if (entry.repoId != null) {
        repoIdToKey.set(entry.repoId, entry.repoFullName);
      }
    }
  }

  for (const q of queries) {
    const entries = await fetchSearchRepos(q, 50);
    for (const entry of entries) {
      upsertSnapshotEntry(entry);
    }
  }

  // Enrich with existing tracked projects when GITHUB_TOKEN is available
  const store = readStore();
  const missingTracked = store.projects
    .filter((p) => {
      if (p.repoId != null && repoIdToKey.has(p.repoId)) {
        return false;
      }
      return !repoMap.has(p.repoFullName);
    })
    .map((p) => ({ owner: p.owner, name: p.name }));

  if (missingTracked.length > 0 && process.env.GITHUB_TOKEN?.trim()) {
    const trackedEntries = await fetchTrackedReposViaGraphQL(missingTracked);
    for (const entry of trackedEntries) {
      upsertSnapshotEntry(entry);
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

  // Sync repoId, stars, forks, language, classification and handle renames on tracked projects
  const snapshotById = new Map<number, RepoSnapshotEntry>();
  for (const entry of repos) {
    if (entry.repoId != null) {
      snapshotById.set(entry.repoId, entry);
    }
  }

  let enrichedProjects = 0;
  const renameMap = new Map<string, string>();
  for (const project of store.projects) {
    const match =
      (project.repoId != null ? snapshotById.get(project.repoId) : undefined) ??
      repoMap.get(project.repoFullName);
    if (!match) {
      continue;
    }

    let changed = false;
    if (match.repoId != null && project.repoId !== match.repoId) {
      project.repoId = match.repoId;
      changed = true;
    }
    if (match.repoFullName !== project.repoFullName) {
      renameMap.set(project.repoFullName, match.repoFullName);
      project.repoFullName = match.repoFullName;
      project.name = match.name;
      project.owner = match.owner;
      project.githubUrl = match.githubUrl;
      changed = true;
    }
    if (!project.language && match.language) {
      project.language = match.language;
      changed = true;
    }
    if (project.stars !== match.stars || project.forks !== match.forks) {
      project.stars = match.stars;
      project.starsText = formatStarsText(match.stars);
      project.forks = match.forks;
      changed = true;
    }
    const classified = classifyProjectDetail({
      repoFullName: match.repoFullName,
      description: match.description || project.description,
      language: match.language ?? project.language,
      rawTags: match.topics,
    });
    if (
      project.category !== classified.category ||
      project.subCategory !== classified.subCategory ||
      project.projectType !== classified.projectType
    ) {
      project.category = classified.category;
      project.subCategory = classified.subCategory;
      project.projectType = classified.projectType;
      changed = true;
    }
    if (changed) {
      enrichedProjects += 1;
    }
  }

  if (renameMap.size > 0) {
    // Deduplicate projects if renamed repo collided with an existing record
    const deduped = new Map<string, (typeof store.projects)[number]>();
    for (const p of store.projects) {
      const existing = deduped.get(p.repoFullName);
      if (!existing || p.lastCollectedAt > existing.lastCollectedAt) {
        deduped.set(p.repoFullName, p);
      }
    }
    store.projects = Array.from(deduped.values());

    for (const ip of store.issueProjects) {
      const nextKey = renameMap.get(ip.repoFullName);
      if (nextKey) {
        ip.repoFullName = nextKey;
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

  const baselineById = new Map<number, RepoSnapshotEntry>();
  const baselineByName = new Map<string, RepoSnapshotEntry>();
  for (const repo of baseline.repos) {
    baselineByName.set(repo.repoFullName, repo);
    if (repo.repoId != null) {
      baselineById.set(repo.repoId, repo);
    }
  }

  const candidates: Array<{ entry: RepoSnapshotEntry; weeklyStars: number }> = [];
  for (const entry of latest.repos) {
    const prev =
      (entry.repoId != null ? baselineById.get(entry.repoId) : undefined) ??
      baselineByName.get(entry.repoFullName);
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
    repoId: entry.repoId ?? null,
    repoFullName: entry.repoFullName,
    name: entry.name,
    owner: entry.owner,
    githubUrl: entry.githubUrl,
    description: entry.description,
    rank: idx + 1,
    stars: entry.stars,
    starsText: formatStarsText(entry.stars),
    forks: entry.forks,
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
