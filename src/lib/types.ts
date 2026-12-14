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

export const PROJECT_TYPES = ['project', 'collection'] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export const SUB_CATEGORIES: Record<Category, readonly string[]> = {
  'AI Agent': ['Agent 框架', 'Agent Skills', 'MCP 服务', '垂直 Agent'],
  AI: ['大模型与推理', '多模态与视觉', 'RAG 与知识库'],
  开发工具: ['命令行与终端', '编辑器与 IDE', '逆向与安全', '构建与测试'],
  前端: ['UI 与组件库', 'Web 与跨端框架'],
  后端: ['API 与服务框架', '运维与自托管'],
  数据库: ['关系与通用数据库', '向量与图数据库'],
  效率工具: ['桌面与系统工具', '自动化与工作流'],
  其他: [],
};

export interface Project {
  repoId?: number | null;
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  descriptionZh?: string;
  category: Category;
  subCategory?: string | null;
  projectType?: ProjectType;
  latestIssueKey: string;
  latestIssueTitle: string;
  firstCollectedAt: string;
  lastCollectedAt: string;
  stars?: number | null;
  starsText: string | null;
  forks?: number | null;
  weeklyStars: number | null;
  repoCreatedAt: string | null;
  createdAt?: string | null;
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
  repoId?: number | null;
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  rank: number | null;
  stars?: number | null;
  starsText: string | null;
  forks?: number | null;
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
  repoId?: number | null;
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
  rank?: number;
  repoId?: number | null;
  repoFullName: string;
  name: string;
  owner: string;
  githubUrl: string;
  description: string;
  descriptionZh: string;
  category: Category;
  subCategory?: string | null;
  projectType: ProjectType;
  stars: number;
  starsText: string;
  forks: number;
  language: string | null;
  topics: string[];
  createdAt: string | null;
  weeklyStars: number | null;
}

export interface RankingsData {
  updatedAt: string;
  snapshotDate: string;
  items: RankedProject[];
}

export interface Submission {
  id: string;
  repoId?: number | null;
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
