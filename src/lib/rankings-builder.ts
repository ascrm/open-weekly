import { classifyProject } from './classifier';
import { getRankings, readStore, saveRankings } from './storage';
import { hasEnoughChinese, translateToChinese } from './translator';
import {
  daysAgoDate,
  findWeeklyBaseline,
  formatStarsText,
} from './snapshot-collector';
import type {
  Category,
  DailySnapshot,
  LanguageRankingGroup,
  RankedProject,
  RankingsData,
  RepoSnapshotEntry,
} from './types';

const EXCLUDED_LANGUAGES = new Set([
  'HTML',
  'CSS',
  'Markdown',
  'TeX',
  'Makefile',
]);

export async function buildAndSaveRankings(
  snapshot: DailySnapshot
): Promise<RankingsData> {
  const store = readStore();
  const prevRankings = getRankings();

  // Seed description translations from existing data to avoid duplicate requests
  const zhDescMap = new Map<string, string>();
  for (const project of store.projects) {
    if (project.description && project.descriptionZh && hasEnoughChinese(project.descriptionZh)) {
      zhDescMap.set(project.description.trim(), project.descriptionZh);
    }
  }
  if (prevRankings) {
    const prevItems = [
      ...prevRankings.darkHorses,
      ...prevRankings.aiPicks,
      ...prevRankings.languages.flatMap((g) => g.items),
    ];
    for (const item of prevItems) {
      if (item.description && item.descriptionZh && hasEnoughChinese(item.descriptionZh)) {
        zhDescMap.set(item.description.trim(), item.descriptionZh);
      }
    }
  }

  // Seed weekly star deltas from baseline snapshot if available, else from projects.json
  const weeklyStarsMap = new Map<string, number>();
  for (const project of store.projects) {
    if (project.weeklyStars != null) {
      weeklyStarsMap.set(project.repoFullName, project.weeklyStars);
    }
  }
  const baseline = findWeeklyBaseline(snapshot.date);
  if (baseline) {
    const baselineMap = new Map(
      baseline.repos.map((r) => [r.repoFullName, r.stars])
    );
    for (const entry of snapshot.repos) {
      const prevStars = baselineMap.get(entry.repoFullName);
      if (prevStars !== undefined && entry.stars > prevStars) {
        weeklyStarsMap.set(entry.repoFullName, entry.stars - prevStars);
      }
    }
  }

  const categoryCache = new Map<string, Category>();
  function getCategory(entry: RepoSnapshotEntry): Category {
    let cat = categoryCache.get(entry.repoFullName);
    if (!cat) {
      cat = classifyProject({
        repoFullName: entry.repoFullName,
        description: entry.description,
        language: entry.language,
        rawTags: entry.topics,
      });
      categoryCache.set(entry.repoFullName, cat);
    }
    return cat;
  }

  async function resolveChineseDesc(description: string): Promise<string> {
    const trimmed = description.trim();
    if (!trimmed) {
      return '';
    }
    const cached = zhDescMap.get(trimmed);
    if (cached) {
      return cached;
    }
    const translated = await translateToChinese(trimmed);
    if (translated) {
      zhDescMap.set(trimmed, translated);
    }
    return translated;
  }

  async function toRankedProjects(
    entries: RepoSnapshotEntry[],
    limit: number
  ): Promise<RankedProject[]> {
    const selected = entries.slice(0, limit);
    const items: RankedProject[] = [];

    for (let i = 0; i < selected.length; i++) {
      const entry = selected[i];
      const descriptionZh = await resolveChineseDesc(entry.description);
      items.push({
        rank: i + 1,
        repoFullName: entry.repoFullName,
        name: entry.name,
        owner: entry.owner,
        githubUrl: entry.githubUrl,
        description: entry.description,
        descriptionZh,
        category: getCategory(entry),
        stars: entry.stars,
        starsText: formatStarsText(entry.stars),
        forks: entry.forks,
        language: entry.language,
        topics: entry.topics,
        createdAt: entry.createdAt,
        weeklyStars: weeklyStarsMap.get(entry.repoFullName) ?? null,
      });
    }
    return items;
  }

  // 1. 黑马榜: created in last 30 days, sorted by stars DESC, forks DESC
  const cutoffDate = daysAgoDate(snapshot.date, 30);
  const darkHorseEntries = snapshot.repos
    .filter((entry) => entry.createdAt && entry.createdAt >= cutoffDate)
    .sort((a, b) => b.stars - a.stars || b.forks - a.forks);
  const darkHorses = await toRankedProjects(darkHorseEntries, 20);

  // 2. 语言分榜: group by primary language (>= 3 repos), top 8 languages, top 15 per language
  const langMap = new Map<string, RepoSnapshotEntry[]>();
  for (const entry of snapshot.repos) {
    if (!entry.language || EXCLUDED_LANGUAGES.has(entry.language)) {
      continue;
    }
    const list = langMap.get(entry.language) ?? [];
    list.push(entry);
    langMap.set(entry.language, list);
  }
  const sortedLangGroups = Array.from(langMap.entries())
    .filter(([, list]) => list.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 8);

  const languages: LanguageRankingGroup[] = [];
  for (const [language, list] of sortedLangGroups) {
    const sorted = [...list].sort((a, b) => b.stars - a.stars || b.forks - a.forks);
    languages.push({
      language,
      totalCount: list.length,
      items: await toRankedProjects(sorted, 15),
    });
  }

  // 3. AI 精选: AI Agent & AI categories, sorted by stars DESC, forks DESC
  const aiEntries = snapshot.repos
    .filter((entry) => {
      const cat = getCategory(entry);
      return cat === 'AI Agent' || cat === 'AI';
    })
    .sort((a, b) => b.stars - a.stars || b.forks - a.forks);
  const aiPicks = await toRankedProjects(aiEntries, 24);

  const rankings: RankingsData = {
    updatedAt: snapshot.capturedAt,
    snapshotDate: snapshot.date,
    darkHorses,
    languages,
    aiPicks,
  };

  saveRankings(rankings);
  return rankings;
}
