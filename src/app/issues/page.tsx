import type { Metadata } from 'next';
import { IssuesView } from '@/components/IssuesView';
import { getAllIssues, getImportLogs } from '@/lib/storage';

export const metadata: Metadata = {
  title: '历史周刊归档',
  description:
    '按周保留每一期 GitHub 热门开源项目周刊的完整收录记录，支持回溯浏览历史期次与导入日志。',
};

export default function IssuesPage() {
  const issues = getAllIssues();
  const logs = getImportLogs(10);

  return <IssuesView issues={issues} logs={logs} />;
}
