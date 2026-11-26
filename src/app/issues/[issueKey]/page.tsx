import { notFound } from 'next/navigation';
import { IssueDetailView } from '@/components/IssueDetailView';
import {
  getAllIssues,
  getIssueByKey,
  getProjectsForIssue,
} from '@/lib/storage';

export function generateStaticParams() {
  return getAllIssues().map((issue) => ({
    issueKey: issue.issueKey,
  }));
}

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ issueKey: string }>;
}) {
  const { issueKey: rawKey } = await params;
  const issueKey = decodeURIComponent(rawKey);
  const issue = getIssueByKey(issueKey);

  if (!issue) {
    notFound();
  }

  const issueProjects = getProjectsForIssue(issue.issueKey);

  return <IssueDetailView issue={issue} issueProjects={issueProjects} />;
}
