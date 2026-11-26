import {
  backfillChineseDescriptions,
  syncIssues,
  type SyncOptions,
} from '../src/lib/sync-service';

function parseArgs(argv: string[]): {
  translateMissing: boolean;
  syncOptions: SyncOptions;
} {
  let translateMissing = false;
  let mode: SyncOptions['mode'] = 'latest';
  let recentCount = 2;
  let issueKey: string | undefined;
  let triggerType: SyncOptions['triggerType'] = 'cli';
  let source: SyncOptions['source'] = 'auto';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--translate-missing') {
      translateMissing = true;
    } else if (arg === '--recent') {
      mode = 'recent';
      const next = Number(argv[i + 1]);
      if (Number.isFinite(next) && next > 0) {
        recentCount = Math.floor(next);
        i += 1;
      }
    } else if (arg === '--issue' && argv[i + 1]) {
      mode = 'issue';
      issueKey = argv[i + 1];
      i += 1;
    } else if (arg === '--trigger' && argv[i + 1]) {
      const value = argv[i + 1];
      if (value === 'schedule' || value === 'manual' || value === 'cli') {
        triggerType = value;
      }
      i += 1;
    } else if (arg === '--source' && argv[i + 1]) {
      const value = argv[i + 1];
      if (value === 'auto' || value === 'self' || value === 'external') {
        source = value;
      }
      i += 1;
    }
  }

  return {
    translateMissing,
    syncOptions: { mode, recentCount, issueKey, triggerType, source },
  };
}

async function main(): Promise<void> {
  const { translateMissing, syncOptions } = parseArgs(process.argv.slice(2));
  if (translateMissing) {
    const res = await backfillChineseDescriptions();
    console.log(
      `[SUCCESS] 已补充翻译 ${res.projectsTranslated} 个项目简介、${res.snapshotsTranslated} 条期次快照`
    );
    return;
  }

  const result = await syncIssues(syncOptions);
  console.log(`[${result.status.toUpperCase()}] ${result.message}`);
  if (result.status === 'failed') {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('[FAILED]', error);
  process.exitCode = 1;
});
