import fs from 'node:fs';
import path from 'node:path';
import type {
  DailySnapshot,
  DataStore,
  ImportLog,
  Issue,
  IssueProject,
  Project,
  RankingsData,
  SnapshotIndexItem,
  Submission,
} from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const SNAPSHOTS_DIR = path.join(DATA_DIR, 'snapshots');
const SNAPSHOT_INDEX_FILE = path.join(SNAPSHOTS_DIR, 'index.json');
const RANKINGS_FILE = path.join(DATA_DIR, 'rankings.json');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const MAX_IMPORT_LOGS = 100;

const FILES = {
  projects: path.join(DATA_DIR, 'projects.json'),
  issues: path.join(DATA_DIR, 'issues.json'),
  issueProjects: path.join(DATA_DIR, 'issue-projects.json'),
  importLogs: path.join(DATA_DIR, 'import-logs.json'),
} as const;

function readJsonArray<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const content = fs.readFileSync(filePath, 'utf8').trim();
  if (!content) {
    return [];
  }
  const parsed: unknown = JSON.parse(content);
  return Array.isArray(parsed) ? (parsed as T[]) : [];
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function readStore(): DataStore {
  return {
    projects: readJsonArray<Project>(FILES.projects),
    issues: readJsonArray<Issue>(FILES.issues),
    issueProjects: readJsonArray<IssueProject>(FILES.issueProjects),
    importLogs: readJsonArray<ImportLog>(FILES.importLogs),
  };
}

export function saveStore(store: DataStore): void {
  writeJsonAtomic(FILES.projects, store.projects);
  writeJsonAtomic(FILES.issues, store.issues);
  writeJsonAtomic(FILES.issueProjects, store.issueProjects);
  writeJsonAtomic(FILES.importLogs, store.importLogs.slice(0, MAX_IMPORT_LOGS));
}

export function appendImportLog(log: ImportLog): void {
  const logs = readJsonArray<ImportLog>(FILES.importLogs);
  writeJsonAtomic(FILES.importLogs, [log, ...logs].slice(0, MAX_IMPORT_LOGS));
}

export function getAllProjects(): Project[] {
  return readJsonArray<Project>(FILES.projects);
}

export function getAllIssues(): Issue[] {
  return readJsonArray<Issue>(FILES.issues).sort((a, b) =>
    b.publishedDate.localeCompare(a.publishedDate) || b.issueKey.localeCompare(a.issueKey)
  );
}

export function getIssueByKey(issueKey: string): Issue | null {
  return getAllIssues().find((issue) => issue.issueKey === issueKey) ?? null;
}

export function getProjectsForIssue(
  issueKey: string
): Array<Project & { snapshot: IssueProject }> {
  const projects = readJsonArray<Project>(FILES.projects);
  const snapshots = readJsonArray<IssueProject>(FILES.issueProjects).filter(
    (item) => item.issueKey === issueKey
  );
  const projectMap = new Map(projects.map((p) => [p.repoFullName, p]));

  const merged: Array<Project & { snapshot: IssueProject }> = [];
  for (const snapshot of snapshots) {
    const project = projectMap.get(snapshot.repoFullName);
    if (project) {
      merged.push({ ...project, snapshot });
    }
  }

  return merged.sort((a, b) => {
    const rankA = a.snapshot.rank ?? Number.MAX_SAFE_INTEGER;
    const rankB = b.snapshot.rank ?? Number.MAX_SAFE_INTEGER;
    return rankA - rankB;
  });
}

export function getImportLogs(limit = 20): ImportLog[] {
  return readJsonArray<ImportLog>(FILES.importLogs).slice(0, limit);
}

export function getSnapshotIndex(): SnapshotIndexItem[] {
  return readJsonArray<SnapshotIndexItem>(SNAPSHOT_INDEX_FILE).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

export function readDailySnapshot(date: string): DailySnapshot | null {
  const filePath = path.join(SNAPSHOTS_DIR, `${date}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const content = fs.readFileSync(filePath, 'utf8').trim();
  if (!content) {
    return null;
  }
  return JSON.parse(content) as DailySnapshot;
}

export function saveDailySnapshot(
  snapshot: DailySnapshot,
  maxRetainDays = 35
): void {
  const filePath = path.join(SNAPSHOTS_DIR, `${snapshot.date}.json`);
  writeJsonAtomic(filePath, snapshot);

  const existing = getSnapshotIndex().filter(
    (item) => item.date !== snapshot.date
  );
  const updatedIndex: SnapshotIndexItem[] = [
    {
      date: snapshot.date,
      capturedAt: snapshot.capturedAt,
      repoCount: snapshot.repoCount,
    },
    ...existing,
  ].sort((a, b) => b.date.localeCompare(a.date));

  const cutoff = new Date(`${snapshot.date}T00:00:00Z`);
  cutoff.setUTCDate(cutoff.getUTCDate() - maxRetainDays);
  const cutoffDate = cutoff.toISOString().slice(0, 10);

  const retained: SnapshotIndexItem[] = [];
  for (const item of updatedIndex) {
    if (item.date < cutoffDate) {
      const oldPath = path.join(SNAPSHOTS_DIR, `${item.date}.json`);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    } else {
      retained.push(item);
    }
  }

  writeJsonAtomic(SNAPSHOT_INDEX_FILE, retained);
}

export function getRawRankings(): unknown {
  if (!fs.existsSync(RANKINGS_FILE)) {
    return null;
  }
  const content = fs.readFileSync(RANKINGS_FILE, 'utf8').trim();
  if (!content) {
    return null;
  }
  return JSON.parse(content) as unknown;
}

export function getRankings(): RankingsData | null {
  const parsed = getRawRankings() as Partial<RankingsData> | null;
  if (!parsed || !Array.isArray(parsed.items)) {
    return null;
  }
  return parsed as RankingsData;
}

export function saveRankings(data: RankingsData): void {
  writeJsonAtomic(RANKINGS_FILE, data);
}

export function getSubmissions(): Submission[] {
  return readJsonArray<Submission>(SUBMISSIONS_FILE).sort((a, b) =>
    b.submittedAt.localeCompare(a.submittedAt)
  );
}

export function saveSubmissions(submissions: Submission[]): void {
  writeJsonAtomic(SUBMISSIONS_FILE, submissions);
}
