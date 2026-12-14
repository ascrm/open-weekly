import type { Metadata } from 'next';
import { SubmitView } from '@/components/SubmitView';
import { getSubmissions } from '@/lib/storage';

export const metadata: Metadata = {
  title: '开发者自荐',
  description:
    '独立开发者与开源作者可提交公开 GitHub 仓库自荐，审核校验开源协议后自动收录至 OpenWeekly 展示。',
};

export default function SubmitPage() {
  const submissions = getSubmissions();

  return <SubmitView submissions={submissions} />;
}
