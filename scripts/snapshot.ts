import { collectDailySnapshot } from '../src/lib/snapshot-collector';

async function main(): Promise<void> {
  const { snapshot, enrichedProjects, rankings } = await collectDailySnapshot();
  console.log(
    `[SUCCESS] 已记录 ${snapshot.date} 快照（共 ${snapshot.repoCount} 个候选仓库，补充 ${enrichedProjects} 个项目语言信息；榜单更新：黑马榜 ${rankings.darkHorses.length} / 语言榜 ${rankings.languages.length} 种语言 / AI 精选 ${rankings.aiPicks.length}）`
  );
}

main().catch((error) => {
  console.error('[FAILED]', error);
  process.exitCode = 1;
});
