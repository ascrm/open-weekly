import { RankingsView } from '@/components/RankingsView';
import { getRankings } from '@/lib/storage';

export default function RankingsPage() {
  const rankings = getRankings();

  return <RankingsView rankings={rankings} />;
}
