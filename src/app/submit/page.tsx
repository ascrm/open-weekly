import { SubmitView } from '@/components/SubmitView';
import { getSubmissions } from '@/lib/storage';

export default function SubmitPage() {
  const submissions = getSubmissions();

  return <SubmitView submissions={submissions} />;
}
