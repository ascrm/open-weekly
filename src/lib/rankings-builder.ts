import { classifyProjectDetail } from './classifier';
import {
  findWeeklyBaseline,
  formatStarsText,
} from './snapshot-collector';
import { getRawRankings, readStore, saveRankings } from './storage';
import {
  cleanChineseTranslation,
  hasEnoughChinese,
  translateToChinese,
} from './translator';
import type {
  DailySnapshot,
  RankedProject,
  RankingsData,
  RepoSnapshotEntry,
} from './types';

interface LegacyRankingsShape {
  darkHorses?: RankedProject[];
  aiPicks?: RankedProject[];
  languages?: Array<{ items?: RankedProject[] }>;
  items?: RankedProject[];
}

export async function buildAndSaveRankings(
  snapshot: DailySnapshot,
  options?: { skipNetworkTranslation?: boolean }
): Promise<RankingsData> {
  const store = readStore();
  const prevRankings = getRawRankings() as LegacyRankingsShape | null;

  // Seed description translations from existing data to avoid duplicate requests
  const zhDescMap = new Map<string, string>();
  for (const project of store.projects) {
    if (
      project.description &&
      project.descriptionZh &&
      hasEnoughChinese(project.descriptionZh)
    ) {
      zhDescMap.set(
        project.description.trim(),
        cleanChineseTranslation(project.descriptionZh)
      );
    }
  }
  if (prevRankings) {
    const prevItems = [
      ...(prevRankings.items ?? []),
      ...(prevRankings.darkHorses ?? []),
      ...(prevRankings.aiPicks ?? []),
      ...(prevRankings.languages ?? []).flatMap((g) => g.items ?? []),
    ];
    for (const item of prevItems) {
      if (
        item.description &&
        item.descriptionZh &&
        hasEnoughChinese(item.descriptionZh)
      ) {
        zhDescMap.set(
          item.description.trim(),
          cleanChineseTranslation(item.descriptionZh)
        );
      }
    }
  }

  // Compute weekly star deltas from baseline snapshot (matching by repoId or repoFullName),
  // and treat newly created repos after the baseline date as full weekly growth.
  const weeklyStarsMap = new Map<string, number>();
  for (const project of store.projects) {
    if (project.weeklyStars != null) {
      weeklyStarsMap.set(project.repoFullName, project.weeklyStars);
    }
  }

  const baseline = findWeeklyBaseline(snapshot.date);
  if (baseline) {
    const baselineById = new Map<number, number>();
    const baselineByName = new Map<string, number>();
    for (const r of baseline.repos) {
      baselineByName.set(r.repoFullName, r.stars);
      if (r.repoId != null) {
        baselineById.set(r.repoId, r.stars);
      }
    }

    for (const entry of snapshot.repos) {
      const prevStars =
        (entry.repoId != null ? baselineById.get(entry.repoId) : undefined) ??
        baselineByName.get(entry.repoFullName);

      if (prevStars !== undefined) {
        if (entry.stars > prevStars) {
          weeklyStarsMap.set(entry.repoFullName, entry.stars - prevStars);
        }
      } else if (entry.createdAt && entry.createdAt >= baseline.date) {
        weeklyStarsMap.set(entry.repoFullName, entry.stars);
      }
    }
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
    if (hasEnoughChinese(trimmed)) {
      const cleaned = cleanChineseTranslation(trimmed);
      zhDescMap.set(trimmed, cleaned);
      return cleaned;
    }
    if (options?.skipNetworkTranslation) {
      return '';
    }
    const translated = await translateToChinese(trimmed);
    if (translated) {
      zhDescMap.set(trimmed, translated);
    }
    return translated;
  }

  const sortedRepos = [...snapshot.repos].sort(
    (a, b) => b.stars - a.stars || b.forks - a.forks
  );

  const items: RankedProject[] = [];
  for (const entry of sortedRepos) {
    const classified = classifyProjectDetail({
      repoFullName: entry.repoFullName,
      description: entry.description,
      language: entry.language,
      rawTags: entry.topics,
    });
    const descriptionZh = await resolveChineseDesc(entry.description);

    items.push({
      repoId: entry.repoId ?? null,
      repoFullName: entry.repoFullName,
      name: entry.name,
      owner: entry.owner,
      githubUrl: entry.githubUrl,
      description: entry.description,
      descriptionZh,
      category: classified.category,
      subCategory: classified.subCategory,
      projectType: classified.projectType,
      stars: entry.stars,
      starsText: formatStarsText(entry.stars),
      forks: entry.forks,
      language: entry.language,
      topics: entry.topics,
      createdAt: entry.createdAt,
      weeklyStars: weeklyStarsMap.get(entry.repoFullName) ?? null,
    });
  }

  const rankings: RankingsData = {
    updatedAt: snapshot.capturedAt,
    snapshotDate: snapshot.date,
    items,
  };

  saveRankings(rankings);
  return rankings;
}
