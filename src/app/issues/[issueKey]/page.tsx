import type { Metadata } from 'next';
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ issueKey: string }>;
}): Promise<Metadata> {
  const { issueKey: rawKey } = await params;
  const issueKey = decodeURIComponent(rawKey);
  const issue = getIssueByKey(issueKey);
  if (!issue) {
    return { title: '周刊期次未找到' };
  }

  return {
    title: `${issue.title} (${issue.publishedDate})`,
    description: `OpenWeekly ${issue.title}，共收录 ${issue.projectCount} 个值得关注的 GitHub 热门开源项目。`,
  };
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
