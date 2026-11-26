export const CATEGORIES = [
  'AI Agent',
  'AI',
  '开发工具',
  '前端',
  '后端',
  '数据库',
  '效率工具',
  '其他',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Project {
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  descriptionZh?: string;
  category: Category;
  latestIssueKey: string;
  latestIssueTitle: string;
  firstCollectedAt: string;
  lastCollectedAt: string;
  starsText: string | null;
  weeklyStars: number | null;
  repoCreatedAt: string | null;
  language: string | null;
}

export interface Issue {
  issueKey: string;
  title: string;
  publishedDate: string;
  periodLabel: string | null;
  sourceRepo: string;
  sourcePath: string;
  sourceUrl: string;
  projectCount: number;
  importedAt: string;
}

export interface IssueProject {
  issueKey: string;
  repoFullName: string;
  rank: number | null;
  starsText: string | null;
  weeklyStars: number | null;
  summarySnapshot: string;
  summarySnapshotZh?: string;
}

export interface ImportLog {
  id: string;
  runAt: string;
  triggerType: 'schedule' | 'manual' | 'cli';
  status: 'success' | 'skipped' | 'failed';
  issueKey: string | null;
  issueTitle: string | null;
  projectsTotal: number;
  projectsAdded: number;
  projectsUpdated: number;
  message: string;
}

export interface DiscoveredIssue {
  issueKey: string;
  title: string;
  publishedDate: string;
  sourceRepo: string;
  sourcePath: string;
  sourceUrl: string;
  rawUrl: string;
}

export interface ParsedProject {
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  rank: number | null;
  starsText: string | null;
  weeklyStars: number | null;
  repoCreatedAt: string | null;
  language: string | null;
  rawTags: string[];
}

export interface ParsedIssueResult {
  periodLabel: string | null;
  projects: ParsedProject[];
}

export interface DataStore {
  projects: Project[];
  issues: Issue[];
  issueProjects: IssueProject[];
  importLogs: ImportLog[];
}

export interface RepoSnapshotEntry {
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  createdAt: string | null;
}

export interface DailySnapshot {
  date: string;
  capturedAt: string;
  repoCount: number;
  repos: RepoSnapshotEntry[];
}

export interface SnapshotIndexItem {
  date: string;
  capturedAt: string;
  repoCount: number;
}

export interface RankedProject {
  rank: number;
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  descriptionZh: string;
  category: Category;
  stars: number;
  starsText: string;
  forks: number;
  language: string | null;
  topics: string[];
  createdAt: string | null;
  weeklyStars: number | null;
}

export interface LanguageRankingGroup {
  language: string;
  totalCount: number;
  items: RankedProject[];
}

export interface RankingsData {
  updatedAt: string;
  snapshotDate: string;
  darkHorses: RankedProject[];
  languages: LanguageRankingGroup[];
  aiPicks: RankedProject[];
}

export interface Submission {
  id: string;
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  tagline: string;
  taglineZh?: string;
  highlights: string[];
  category: Category;
  authorGithub: string;
  starsText: string | null;
  language: string | null;
  license: string | null;
  submittedAt: string;
  issueNumber: number | null;
  issueUrl: string | null;
}
