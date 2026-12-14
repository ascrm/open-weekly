import { classifyProjectDetail } from './classifier';
import { discoverIssues, fetchIssueMarkdown } from './github';
import { parseWeeklyMarkdown } from './parser';
import { buildSelfWeeklyIssue, parseStarsText } from './snapshot-collector';
import { appendImportLog, readStore, saveStore } from './storage';
import {
  cleanChineseTranslation,
  hasEnoughChinese,
  translateToChinese,
} from './translator';
import type {
  DiscoveredIssue,
  ImportLog,
  Issue,
  IssueProject,
  ParsedIssueResult,
  Project,
} from './types';

export interface SyncOptions {
  mode: 'latest' | 'recent' | 'issue';
  recentCount?: number;
  issueKey?: string;
  triggerType: 'schedule' | 'manual' | 'cli';
  source?: 'auto' | 'self' | 'external';
}

export interface SyncSummary {
  status: 'success' | 'skipped' | 'failed';
  importedIssues: string[];
  message: string;
}

function createLogId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function selectTargetIssues(
  discovered: DiscoveredIssue[],
  existingKeys: Set<string>,
  options: SyncOptions
): { targets: DiscoveredIssue[]; skipMessage?: string } {
  if (discovered.length === 0) {
    return { targets: [], skipMessage: '未从上游仓库发现可用周刊期次' };
  }

  if (options.mode === 'issue') {
    const key = options.issueKey?.trim();
    if (!key) {
      throw new Error('指定按期次同步时必须提供 issueKey');
    }
    const target = discovered.find((item) => item.issueKey === key);
    if (!target) {
      throw new Error(`未找到期次 ${key}`);
    }
    if (existingKeys.has(target.issueKey)) {
      return {
        targets: [],
        skipMessage: `期次 ${target.issueKey} 已存在，跳过重复导入`,
      };
    }
    return { targets: [target] };
  }

  if (options.mode === 'recent') {
    const count = Math.max(1, options.recentCount ?? 2);
    const slice = discovered.slice(0, count);
    const pending = slice
      .filter((item) => !existingKeys.has(item.issueKey))
      .sort(
        (a, b) =>
          a.publishedDate.localeCompare(b.publishedDate) ||
          a.issueKey.localeCompare(b.issueKey)
      );

    if (pending.length === 0) {
      return {
        targets: [],
        skipMessage: `最近 ${count} 期周刊均已导入，无需重复同步`,
      };
    }
    return { targets: pending };
  }

  const latest = discovered[0];
  if (existingKeys.has(latest.issueKey)) {
    return {
      targets: [],
      skipMessage: `最新一期 (${latest.issueKey} ${latest.title}) 已导入，无新增内容`,
    };
  }
  return { targets: [latest] };
}

async function importParsedIssue(params: {
  target: DiscoveredIssue;
  parsed: ParsedIssueResult;
  triggerType: SyncOptions['triggerType'];
  projectMap: Map<string, Project>;
  issueList: Issue[];
  issueProjectList: IssueProject[];
  importLogs: ImportLog[];
}): Promise<void> {
  const {
    target,
    parsed,
    triggerType,
    projectMap,
    issueList,
    issueProjectList,
    importLogs,
  } = params;
  const nowIso = new Date().toISOString();

  let added = 0;
  let updated = 0;
  const newSnapshots: IssueProject[] = [];

  const repoIdToKey = new Map<number, string>();
  for (const [key, proj] of projectMap.entries()) {
    if (proj.repoId != null) {
      repoIdToKey.set(proj.repoId, key);
    }
  }

  for (const parsedProject of parsed.projects) {
    const classified = classifyProjectDetail({
      repoFullName: parsedProject.repoFullName,
      description: parsedProject.description,
      language: parsedProject.language,
      rawTags: parsedProject.rawTags,
    });

    // Migrate renamed repo key if repoId matches an existing project under an older full name
    const oldKeyById =
      parsedProject.repoId != null
        ? repoIdToKey.get(parsedProject.repoId)
        : undefined;
    if (oldKeyById && oldKeyById !== parsedProject.repoFullName) {
      const oldProject = projectMap.get(oldKeyById);
      if (oldProject && !projectMap.has(parsedProject.repoFullName)) {
        projectMap.delete(oldKeyById);
        projectMap.set(parsedProject.repoFullName, {
          ...oldProject,
          repoFullName: parsedProject.repoFullName,
          name: parsedProject.name,
          owner: parsedProject.owner,
          githubUrl: parsedProject.githubUrl,
        });
        for (const snap of issueProjectList) {
          if (snap.repoFullName === oldKeyById) {
            snap.repoFullName = parsedProject.repoFullName;
          }
        }
      }
      if (parsedProject.repoId != null) {
        repoIdToKey.set(parsedProject.repoId, parsedProject.repoFullName);
      }
    }

    const existing = projectMap.get(parsedProject.repoFullName);
    const trimmedDesc = parsedProject.description.trim();
    const canReuseZh =
      existing &&
      existing.description.trim() === trimmedDesc &&
      existing.descriptionZh &&
      hasEnoughChinese(existing.descriptionZh);
    const descriptionZh = canReuseZh
      ? cleanChineseTranslation(existing.descriptionZh!)
      : await translateToChinese(parsedProject.description);

    const parsedStars =
      parsedProject.stars ?? parseStarsText(parsedProject.starsText);

    if (!existing) {
      added += 1;
      projectMap.set(parsedProject.repoFullName, {
        repoId: parsedProject.repoId ?? null,
        repoFullName: parsedProject.repoFullName,
        name: parsedProject.name,
        owner: parsedProject.owner,
        githubUrl: parsedProject.githubUrl,
        description: parsedProject.description,
        descriptionZh,
        category: classified.category,
        subCategory: classified.subCategory,
        projectType: classified.projectType,
        latestIssueKey: target.issueKey,
        latestIssueTitle: target.title,
        firstCollectedAt: target.publishedDate,
        lastCollectedAt: target.publishedDate,
        stars: parsedStars,
        starsText: parsedProject.starsText,
        forks: parsedProject.forks ?? null,
        weeklyStars: parsedProject.weeklyStars,
        repoCreatedAt: parsedProject.repoCreatedAt,
        language: parsedProject.language,
      });
      if (parsedProject.repoId != null) {
        repoIdToKey.set(parsedProject.repoId, parsedProject.repoFullName);
      }
    } else {
      updated += 1;
      const isNewerIssue = target.publishedDate >= existing.lastCollectedAt;
      const firstCollectedAt =
        target.publishedDate < existing.firstCollectedAt
          ? target.publishedDate
          : existing.firstCollectedAt;
      const nextDescription =
        isNewerIssue && parsedProject.description
          ? parsedProject.description
          : existing.description || parsedProject.description;
      const nextDescriptionZh =
        isNewerIssue && descriptionZh
          ? descriptionZh
          : existing.descriptionZh
            ? cleanChineseTranslation(existing.descriptionZh)
            : descriptionZh;

      const nextCategory =
        existing.category === '其他' && classified.category !== '其他'
          ? classified.category
          : isNewerIssue && classified.category !== '其他'
            ? classified.category
            : existing.category;
      const nextSubCategory =
        nextCategory === classified.category
          ? classified.subCategory
          : existing.subCategory ?? null;

      projectMap.set(parsedProject.repoFullName, {
        ...existing,
        repoId: parsedProject.repoId ?? existing.repoId ?? null,
        name: isNewerIssue ? parsedProject.name : existing.name,
        owner: isNewerIssue ? parsedProject.owner : existing.owner,
        description: nextDescription,
        descriptionZh: nextDescriptionZh,
        category: nextCategory,
        subCategory: nextSubCategory,
        projectType: classified.projectType,
        latestIssueKey: isNewerIssue ? target.issueKey : existing.latestIssueKey,
        latestIssueTitle: isNewerIssue ? target.title : existing.latestIssueTitle,
        firstCollectedAt,
        lastCollectedAt: isNewerIssue ? target.publishedDate : existing.lastCollectedAt,
        stars: isNewerIssue
          ? parsedStars ?? existing.stars ?? null
          : existing.stars ?? parsedStars ?? null,
        starsText: isNewerIssue
          ? parsedProject.starsText ?? existing.starsText
          : existing.starsText,
        forks: isNewerIssue
          ? parsedProject.forks ?? existing.forks ?? null
          : existing.forks ?? parsedProject.forks ?? null,
        weeklyStars: isNewerIssue ? parsedProject.weeklyStars : existing.weeklyStars,
        repoCreatedAt: parsedProject.repoCreatedAt ?? existing.repoCreatedAt,
        language: parsedProject.language ?? existing.language,
      });
    }

    newSnapshots.push({
      issueKey: target.issueKey,
      repoFullName: parsedProject.repoFullName,
      rank: parsedProject.rank,
      starsText: parsedProject.starsText,
      weeklyStars: parsedProject.weeklyStars,
      summarySnapshot: parsedProject.description,
      summarySnapshotZh: descriptionZh,
    });
  }

  const filteredSnapshots = issueProjectList.filter(
    (item) => item.issueKey !== target.issueKey
  );
  issueProjectList.length = 0;
  issueProjectList.push(...filteredSnapshots, ...newSnapshots);

  const newIssue: Issue = {
    issueKey: target.issueKey,
    title: target.title,
    publishedDate: target.publishedDate,
    periodLabel: parsed.periodLabel,
    sourceRepo: target.sourceRepo,
    sourcePath: target.sourcePath,
    sourceUrl: target.sourceUrl,
    projectCount: parsed.projects.length,
    importedAt: nowIso,
  };
  issueList.push(newIssue);

  importLogs.unshift({
    id: createLogId(),
    runAt: nowIso,
    triggerType,
    status: 'success',
    issueKey: target.issueKey,
    issueTitle: target.title,
    projectsTotal: parsed.projects.length,
    projectsAdded: added,
    projectsUpdated: updated,
    message: `成功导入 ${target.title}（共 ${parsed.projects.length} 个项目，新增 ${added}，更新 ${updated}）`,
  });
}

function persistSortedStore(params: {
  projectMap: Map<string, Project>;
  issueList: Issue[];
  issueProjectList: IssueProject[];
  importLogs: ImportLog[];
}): void {
  const sortedProjects = Array.from(params.projectMap.values()).sort(
    (a, b) =>
      b.lastCollectedAt.localeCompare(a.lastCollectedAt) ||
      (b.weeklyStars ?? 0) - (a.weeklyStars ?? 0) ||
      a.name.localeCompare(b.name)
  );
  const sortedIssues = params.issueList.sort(
    (a, b) =>
      b.publishedDate.localeCompare(a.publishedDate) ||
      b.issueKey.localeCompare(a.issueKey)
  );

  saveStore({
    projects: sortedProjects,
    issues: sortedIssues,
    issueProjects: params.issueProjectList,
    importLogs: params.importLogs,
  });
}

export async function syncIssues(options: SyncOptions): Promise<SyncSummary> {
  const store = readStore();
  const existingKeys = new Set(store.issues.map((item) => item.issueKey));
  const sourceMode = options.source ?? 'auto';

  const projectMap = new Map<string, Project>(
    store.projects.map((p) => [p.repoFullName, p])
  );
  const issueList = [...store.issues];
  const issueProjectList = [...store.issueProjects];
  const importLogs = [...store.importLogs];

  // Try Scheme 2 self-collected snapshot delta first when syncing latest
  if (options.mode === 'latest' && sourceMode !== 'external') {
    const selfBuilt = buildSelfWeeklyIssue(20);
    if (selfBuilt) {
      const { issue: target, parsed } = selfBuilt;
      if (existingKeys.has(target.issueKey)) {
        const message = `最新自建周刊 (${target.issueKey} ${target.title}) 已导入，无新增内容`;
        appendImportLog({
          id: createLogId(),
          runAt: new Date().toISOString(),
          triggerType: options.triggerType,
          status: 'skipped',
          issueKey: target.issueKey,
          issueTitle: target.title,
          projectsTotal: 0,
          projectsAdded: 0,
          projectsUpdated: 0,
          message,
        });
        return { status: 'skipped', importedIssues: [], message };
      }

      await importParsedIssue({
        target,
        parsed,
        triggerType: options.triggerType,
        projectMap,
        issueList,
        issueProjectList,
        importLogs,
      });
      persistSortedStore({ projectMap, issueList, issueProjectList, importLogs });
      return {
        status: 'success',
        importedIssues: [target.issueKey],
        message: `基于自建快照成功导入 ${target.issueKey} (${target.title})`,
      };
    }

    if (sourceMode === 'self') {
      const message = '快照积累不足 7 天，暂无法生成自建周榜';
      appendImportLog({
        id: createLogId(),
        runAt: new Date().toISOString(),
        triggerType: options.triggerType,
        status: 'skipped',
        issueKey: null,
        issueTitle: null,
        projectsTotal: 0,
        projectsAdded: 0,
        projectsUpdated: 0,
        message,
      });
      return { status: 'skipped', importedIssues: [], message };
    }
  }

  let discovered: DiscoveredIssue[];
  try {
    discovered = await discoverIssues();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    appendImportLog({
      id: createLogId(),
      runAt: new Date().toISOString(),
      triggerType: options.triggerType,
      status: 'failed',
      issueKey: options.issueKey ?? null,
      issueTitle: null,
      projectsTotal: 0,
      projectsAdded: 0,
      projectsUpdated: 0,
      message,
    });
    return { status: 'failed', importedIssues: [], message };
  }

  const { targets, skipMessage } = selectTargetIssues(
    discovered,
    existingKeys,
    options
  );

  if (targets.length === 0) {
    const latest = discovered[0] ?? null;
    const message = skipMessage ?? '没有新的周刊内容需要导入';
    appendImportLog({
      id: createLogId(),
      runAt: new Date().toISOString(),
      triggerType: options.triggerType,
      status: 'skipped',
      issueKey: latest?.issueKey ?? null,
      issueTitle: latest?.title ?? null,
      projectsTotal: 0,
      projectsAdded: 0,
      projectsUpdated: 0,
      message,
    });
    return { status: 'skipped', importedIssues: [], message };
  }

  const importedIssues: string[] = [];

  for (const target of targets) {
    try {
      const markdown = await fetchIssueMarkdown(target);
      const parsed = parseWeeklyMarkdown(markdown, target);

      await importParsedIssue({
        target,
        parsed,
        triggerType: options.triggerType,
        projectMap,
        issueList,
        issueProjectList,
        importLogs,
      });
      importedIssues.push(target.issueKey);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      appendImportLog({
        id: createLogId(),
        runAt: new Date().toISOString(),
        triggerType: options.triggerType,
        status: 'failed',
        issueKey: target.issueKey,
        issueTitle: target.title,
        projectsTotal: 0,
        projectsAdded: 0,
        projectsUpdated: 0,
        message,
      });
      return {
        status: 'failed',
        importedIssues,
        message: `导入 ${target.issueKey} 失败: ${message}`,
      };
    }
  }

  persistSortedStore({ projectMap, issueList, issueProjectList, importLogs });

  return {
    status: 'success',
    importedIssues,
    message: `同步完成，共导入 ${importedIssues.length} 期周刊: ${importedIssues.join(', ')}`,
  };
}

export async function backfillChineseDescriptions(): Promise<{
  projectsTranslated: number;
  snapshotsTranslated: number;
}> {
  const store = readStore();
  let projectsTranslated = 0;
  let snapshotsTranslated = 0;

  for (const project of store.projects) {
    if (!project.description.trim()) {
      continue;
    }
    if (project.descriptionZh && hasEnoughChinese(project.descriptionZh)) {
      const cleaned = cleanChineseTranslation(project.descriptionZh);
      if (cleaned !== project.descriptionZh) {
        project.descriptionZh = cleaned;
        projectsTranslated += 1;
      }
      continue;
    }
    const translated = await translateToChinese(project.description);
    if (translated) {
      project.descriptionZh = translated;
      projectsTranslated += 1;
    }
  }

  for (const snapshot of store.issueProjects) {
    if (!snapshot.summarySnapshot.trim()) {
      continue;
    }
    if (
      snapshot.summarySnapshotZh &&
      hasEnoughChinese(snapshot.summarySnapshotZh)
    ) {
      const cleaned = cleanChineseTranslation(snapshot.summarySnapshotZh);
      if (cleaned !== snapshot.summarySnapshotZh) {
        snapshot.summarySnapshotZh = cleaned;
        snapshotsTranslated += 1;
      }
      continue;
    }
    const translated = await translateToChinese(snapshot.summarySnapshot);
    if (translated) {
      snapshot.summarySnapshotZh = translated;
      snapshotsTranslated += 1;
    }
  }

  if (projectsTranslated > 0 || snapshotsTranslated > 0) {
    saveStore(store);
  }

  return { projectsTranslated, snapshotsTranslated };
}
