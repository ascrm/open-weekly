import { HomeView } from '@/components/HomeView';
import type { CardProject } from '@/components/ProjectCard';
import { parseStarsText } from '@/lib/snapshot-collector';
import {
  getAllIssues,
  getAllProjects,
  getImportLogs,
  getRankings,
} from '@/lib/storage';
import type { Project, RankedProject } from '@/lib/types';

function mergeRankedWithProject(
  ranked: RankedProject,
  matched?: Project
): CardProject {
  return {
    repoFullName: ranked.repoFullName,
    name: ranked.name,
    owner: ranked.owner,
    githubUrl: ranked.githubUrl,
    description: ranked.description || matched?.description || '',
    descriptionZh: ranked.descriptionZh || matched?.descriptionZh,
    category: ranked.category,
    subCategory: ranked.subCategory ?? null,
    projectType: ranked.projectType,
    latestIssueKey: matched?.latestIssueKey ?? null,
    latestIssueTitle: matched?.latestIssueTitle ?? null,
    lastCollectedAt: matched?.lastCollectedAt ?? null,
    stars: ranked.stars,
    starsText: ranked.starsText,
    forks: ranked.forks,
    weeklyStars: ranked.weeklyStars ?? matched?.weeklyStars ?? null,
    createdAt: ranked.createdAt ?? matched?.repoCreatedAt ?? null,
    language: ranked.language ?? matched?.language ?? null,
  };
}

function projectToCardProject(project: Project): CardProject {
  return {
    repoFullName: project.repoFullName,
    name: project.name,
    owner: project.owner,
    githubUrl: project.githubUrl,
    description: project.description,
    descriptionZh: project.descriptionZh,
    category: project.category,
    subCategory: project.subCategory ?? null,
    projectType: project.projectType ?? 'project',
    latestIssueKey: project.latestIssueKey,
    latestIssueTitle: project.latestIssueTitle,
    lastCollectedAt: project.lastCollectedAt,
    stars: project.stars ?? parseStarsText(project.starsText),
    starsText: project.starsText,
    forks: project.forks ?? null,
    weeklyStars: project.weeklyStars,
    createdAt: project.createdAt ?? project.repoCreatedAt ?? null,
    language: project.language,
  };
}

export default function HomePage() {
  const projects = getAllProjects();
  const issues = getAllIssues();
  const rawLatestIssue = issues[0] ?? null;
  const latestLog = getImportLogs(1)[0] ?? null;
  const rankings = getRankings();

  const projectById = new Map<number, Project>();
  const projectByName = new Map<string, Project>();
  for (const project of projects) {
    projectByName.set(project.repoFullName, project);
    if (project.repoId != null) {
      projectById.set(project.repoId, project);
    }
  }

  let unifiedProjects: CardProject[];

  if (rankings && rankings.items.length > 0) {
    const seenIds = new Set<number>();
    const seenNames = new Set<string>();
    const mergedRanked = rankings.items.map((ranked) => {
      if (ranked.repoId != null) {
        seenIds.add(ranked.repoId);
      }
      seenNames.add(ranked.repoFullName);
      const matched =
        (ranked.repoId != null ? projectById.get(ranked.repoId) : undefined) ??
        projectByName.get(ranked.repoFullName);
      return mergeRankedWithProject(ranked, matched);
    });

    const extraProjects = projects
      .filter((p) => {
        if (p.repoId != null && seenIds.has(p.repoId)) {
          return false;
        }
        return !seenNames.has(p.repoFullName);
      })
      .map(projectToCardProject);

    unifiedProjects = [...mergedRanked, ...extraProjects];
  } else {
    unifiedProjects = projects.map(projectToCardProject);
  }

  const latestIssue = rawLatestIssue
    ? {
        issueKey: rawLatestIssue.issueKey,
        title: rawLatestIssue.title,
        publishedDate: rawLatestIssue.publishedDate,
        periodLabel: rawLatestIssue.periodLabel,
        projectCount: rawLatestIssue.projectCount,
      }
    : null;

  return (
    <HomeView
      projects={unifiedProjects}
      issuesCount={issues.length}
      latestIssue={latestIssue}
      lastSyncAt={latestLog?.runAt ?? null}
      snapshotDate={rankings?.snapshotDate ?? null}
    />
  );
}
