import { IssuesView } from '@/components/IssuesView';
import { getAllIssues, getImportLogs } from '@/lib/storage';

export default function IssuesPage() {
  const issues = getAllIssues();
  const logs = getImportLogs(10);

  return <IssuesView issues={issues} logs={logs} />;
}
