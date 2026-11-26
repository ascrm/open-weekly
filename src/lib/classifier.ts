import type { Category } from './types';

interface CategoryRule {
  category: Category;
  enPatterns: RegExp[];
  zhKeywords: string[];
}

// Ordered from high-specificity domains to broader tool categories.
const CATEGORY_RULES: CategoryRule[] = [
  {
    category: 'AI Agent',
    enPatterns: [
      /\bagents?\b/i,
      /\bagentic\b/i,
      /\bsuperagent\b/i,
      /\bmcp\b/i,
      /\bclaude[- ]?code\b/i,
      /\bcodex\b/i,
      /\bskills?\b/i,
      /\bmulti[- ]?agent\b/i,
      /\bcoworkers?\b/i,
      /\bopenbot\b/i,
      /\bharness\b/i,
      /\bautogen\b/i,
      /\bcrewai\b/i,
      /\blanggraph\b/i,
      /\bworkflow skills\b/i,
    ],
    zhKeywords: ['智能体', '代理', '自动化工作流'],
  },
  {
    category: '数据库',
    enPatterns: [
      /\bdatabases?\b/i,
      /\bsql\b/i,
      /\bpostgres(?:ql)?\b/i,
      /\bmysql\b/i,
      /\bsqlite\b/i,
      /\bmongodb\b/i,
      /\bredis\b/i,
      /\bclickhouse\b/i,
      /\bduckdb\b/i,
      /\borm\b/i,
      /\bvector[- ]?db\b/i,
      /\bqdrant\b/i,
      /\bmilvus\b/i,
      /\bsupabase\b/i,
    ],
    zhKeywords: ['数据库', '知识图谱', '向量检索'],
  },
  {
    category: 'AI',
    enPatterns: [
      /\bai\b/i,
      /\bllm\b/i,
      /\bgpt\b/i,
      /\bdeepseek\b/i,
      /\bclaude\b/i,
      /\bgemini\b/i,
      /\bopenai\b/i,
      /\brag\b/i,
      /\bocr\b/i,
      /\btts\b/i,
      /\basr\b/i,
      /\binference\b/i,
      /\btransformer\b/i,
      /\bdiffusion\b/i,
      /\bmachine learning\b/i,
      /\bdeep learning\b/i,
      /\bembedding\b/i,
      /\bfine[- ]?tun/i,
      /\blangchain\b/i,
    ],
    zhKeywords: ['人工智能', '大模型', '机器学习', '深度学习', '推理框架', '语音识别'],
  },
  {
    category: '前端',
    enPatterns: [
      /\bfrontend\b/i,
      /\breact\b/i,
      /\bnext\.?js\b/i,
      /\bvue\b/i,
      /\bsvelte\b/i,
      /\bangular\b/i,
      /\btailwind\b/i,
      /\bcss\b/i,
      /\bhtml\b/i,
      /\bui\b/i,
      /\binterface\b/i,
      /\bwebgl\b/i,
      /\bsvg\b/i,
      /\bcanvas\b/i,
      /\bbrowser\b/i,
      /\bdom\b/i,
      /\bcomponent\b/i,
      /\bdesign system\b/i,
      /\bgallery\b/i,
    ],
    zhKeywords: ['前端', '界面', '组件库', '网页', '画廊', '桌面应用'],
  },
  {
    category: '后端',
    enPatterns: [
      /\bbackend\b/i,
      /\bserver\b/i,
      /\bapi\b/i,
      /\bgrpc\b/i,
      /\bgraphql\b/i,
      /\bhttp\b/i,
      /\bmicroservice\b/i,
      /\bdistributed\b/i,
      /\bkubernetes\b/i,
      /\bdocker\b/i,
      /\bpaas\b/i,
      /\bself[- ]?host/i,
      /\bproxy\b/i,
      /\bauth(?:entication)?\b/i,
      /\brust\b/i,
      /\bgolang\b/i,
      /\bfastapi\b/i,
    ],
    zhKeywords: ['后端', '服务端', '微服务', '自托管', '身份认证', '分布式'],
  },
  {
    category: '开发工具',
    enPatterns: [
      /\bcli\b/i,
      /\bsdk\b/i,
      /\bide\b/i,
      /\beditor\b/i,
      /\bterminal\b/i,
      /\bgit\b/i,
      /\bdebug\b/i,
      /\blint\b/i,
      /\bcompiler\b/i,
      /\bscanner\b/i,
      /\bsecurity\b/i,
      /\bdevtools?\b/i,
      /\bdeveloper\b/i,
      /\bframework\b/i,
      /\btesting\b/i,
      /\brecomp\b/i,
      /\bvim\b/i,
      /\bneovim\b/i,
      /\bvscode\b/i,
    ],
    zhKeywords: ['开发工具', '编辑器', '命令行', '编译器', '安全扫描', '代码', '开发框架'],
  },
  {
    category: '效率工具',
    enPatterns: [
      /\bproductivity\b/i,
      /\btoolkit\b/i,
      /\butil(?:ity|ities|s)?\b/i,
      /\bautomation\b/i,
      /\bworkflow\b/i,
      /\bnotes?\b/i,
      /\bmenu bar\b/i,
      /\blauncher\b/i,
      /\bcleaner\b/i,
      /\btracker\b/i,
      /\bmonitor\b/i,
      /\bdesktop\b/i,
      /\bandroid\b/i,
      /\bmacos\b/i,
      /\btv\b/i,
      /\bremote\b/i,
    ],
    zhKeywords: ['效率', '实用工具', '遥控', '清理', '桌面', '笔记', '监控', '自动化', '广告'],
  },
];

export function classifyProject(input: {
  repoFullName: string;
  description: string;
  language?: string | null;
  rawTags?: string[];
}): Category {
  const haystack = [
    input.repoFullName,
    input.description,
    input.language ?? '',
    ...(input.rawTags ?? []),
  ]
    .join(' ')
    .trim();

  if (!haystack) {
    return '其他';
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.enPatterns.some((pattern) => pattern.test(haystack))) {
      return rule.category;
    }
    if (rule.zhKeywords.some((kw) => haystack.includes(kw))) {
      return rule.category;
    }
  }

  return '其他';
}
