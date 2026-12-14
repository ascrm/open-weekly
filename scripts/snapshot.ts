import { classifyProjectDetail } from '../src/lib/classifier';
import { buildAndSaveRankings } from '../src/lib/rankings-builder';
import {
  collectDailySnapshot,
  formatStarsText,
  parseStarsText,
} from '../src/lib/snapshot-collector';
import {
  getSnapshotIndex,
  readDailySnapshot,
  readStore,
  saveStore,
} from '../src/lib/storage';
import { cleanChineseTranslation } from '../src/lib/translator';
import type { Project, RepoSnapshotEntry } from '../src/lib/types';

async function rebuildLocal(): Promise<void> {
  const index = getSnapshotIndex();
  if (index.length === 0) {
    throw new Error('未找到本地每日快照数据');
  }
  const latestSnapshot = readDailySnapshot(index[0].date);
  if (!latestSnapshot) {
    throw new Error(`无法读取最新快照 ${index[0].date}`);
  }

  const store = readStore();
  const snapById = new Map<number, RepoSnapshotEntry>();
  const snapByName = new Map<string, RepoSnapshotEntry>();
  const snapByOwnerCreated = new Map<string, RepoSnapshotEntry[]>();

  for (const repo of latestSnapshot.repos) {
    snapByName.set(repo.repoFullName, repo);
    if (repo.repoId != null) {
      snapById.set(repo.repoId, repo);
    }
    if (repo.createdAt) {
      const key = `${repo.owner.toLowerCase()}#${repo.createdAt}`;
      const list = snapByOwnerCreated.get(key) ?? [];
      list.push(repo);
      snapByOwnerCreated.set(key, list);
    }
  }

  const renameMap = new Map<string, string>();
  let renamedCount = 0;

  for (const project of store.projects) {
    let match =
      (project.repoId != null ? snapById.get(project.repoId) : undefined) ??
      snapByName.get(project.repoFullName);

    // Fallback rename detection by identical (owner, createdAt) when snapshot lacks exact name
    if (!match && project.repoCreatedAt) {
      const key = `${project.owner.toLowerCase()}#${project.repoCreatedAt}`;
      const candidates = snapByOwnerCreated.get(key) ?? [];
      if (candidates.length === 1) {
        match = candidates[0];
      }
    }

    if (match) {
      if (match.repoId != null) {
        project.repoId = match.repoId;
      }
      if (match.repoFullName !== project.repoFullName) {
        renameMap.set(project.repoFullName, match.repoFullName);
        project.repoFullName = match.repoFullName;
        project.name = match.name;
        project.owner = match.owner;
        project.githubUrl = match.githubUrl;
        renamedCount += 1;
      }
      if (match.description && !project.description) {
        project.description = match.description;
      }
      project.stars = match.stars;
      project.starsText = formatStarsText(match.stars);
      project.forks = match.forks;
      project.language = match.language ?? project.language;
    } else if (project.stars == null) {
      project.stars = parseStarsText(project.starsText);
    }

    const classified = classifyProjectDetail({
      repoFullName: project.repoFullName,
      description: match?.description || project.description,
      language: project.language,
      rawTags: match?.topics ?? [],
    });
    project.category = classified.category;
    project.subCategory = classified.subCategory;
    project.projectType = classified.projectType;

    if (project.descriptionZh) {
      project.descriptionZh = cleanChineseTranslation(project.descriptionZh);
    }
  }

  // Deduplicate projects in case a renamed repo already existed
  const dedupedProjects = new Map<string, Project>();
  for (const project of store.projects) {
    const existing = dedupedProjects.get(project.repoFullName);
    if (!existing || project.lastCollectedAt > existing.lastCollectedAt) {
      dedupedProjects.set(project.repoFullName, project);
    }
  }
  store.projects = Array.from(dedupedProjects.values());

  for (const ip of store.issueProjects) {
    const nextKey = renameMap.get(ip.repoFullName);
    if (nextKey) {
      ip.repoFullName = nextKey;
    }
    if (ip.summarySnapshotZh) {
      ip.summarySnapshotZh = cleanChineseTranslation(ip.summarySnapshotZh);
    }
  }

  saveStore(store);

  const rankings = await buildAndSaveRankings(latestSnapshot, {
    skipNetworkTranslation: true,
  });

  console.log(
    `[SUCCESS] 本地重建完成：清理 ${store.projects.length} 个项目（合并改名 ${renamedCount} 个），生成 ${rankings.items.length} 条统一榜单数据（快照 ${rankings.snapshotDate}）`
  );
}

async function main(): Promise<void> {
  if (process.argv.includes('--rebuild-local')) {
    await rebuildLocal();
    return;
  }

  const { snapshot, enrichedProjects, rankings } = await collectDailySnapshot();
  console.log(
    `[SUCCESS] 已记录 ${snapshot.date} 快照（共 ${snapshot.repoCount} 个候选仓库，补充/更新 ${enrichedProjects} 个项目；统一榜单共 ${rankings.items.length} 条）`
  );
}

main().catch((error) => {
  console.error('[FAILED]', error);
  process.exitCode = 1;
});
