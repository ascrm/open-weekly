import { HomeView } from '@/components/HomeView';
import { getAllIssues, getAllProjects, getImportLogs } from '@/lib/storage';

export default function HomePage() {
  const projects = getAllProjects();
  const issues = getAllIssues();
  const latestIssue = issues[0] ?? null;
  const latestLog = getImportLogs(1)[0] ?? null;

  return (
    <HomeView
      projects={projects}
      issuesCount={issues.length}
      latestIssue={latestIssue}
      latestLog={latestLog}
    />
  );
}
