import type { Category, ProjectType } from './types';

export interface ClassificationResult {
  category: Category;
  subCategory: string | null;
  projectType: ProjectType;
}

interface SubCategoryRule {
  subCategory: string;
  enPatterns: RegExp[];
  zhKeywords: string[];
}

interface CategoryRule {
  category: Category;
  enPatterns: RegExp[];
  zhKeywords: string[];
  subCategories: SubCategoryRule[];
}

const COLLECTION_NAME_PATTERN =
  /^awesome[-_]|roadmap|free-programming-books|public-apis|gitignore|project-based-learning|cheatsheet|interview|tutorials/i;

const COLLECTION_TOPICS = new Set([
  'awesome',
  'awesome-list',
  'curated-list',
  'free-books',
  'books',
  'curriculum',
  'courses',
  'roadmap',
  'study-guide',
  'cheatsheet',
  'interview-questions',
  'algorithms-implemented',
]);

const COLLECTION_DESC_PATTERNS: RegExp[] = [
  /\b(curated list|collective list|definitive list|awesome list|free .* books|roadmaps?,\s*guides|self-taught education|project-based tutorials|all algorithms implemented|collection of useful|cheatsheet)\b/i,
  /^(?:a |the )?(?:curated |collective |definitive |comprehensive |awesome )?list of\b/i,
];

const COLLECTION_DESC_ZH_PATTERN =
  /精选列表|资源合集|参考图库|学习路线|面试题|教程合集/;

const GENERAL_COLLECTION_NAME_PATTERN =
  /^(free-programming-books|developer-roadmap|project-based-learning|computer-science|public-apis|awesome-python|awesome-go|python|gitignore)$/i;

const GENERAL_COLLECTION_DESC_PATTERN =
  /\b(free.*programming books|project-based tutorials|self-taught education in computer science|roadmaps,\s*guides|all algorithms implemented|collective list of free apis)\b/i;

// Ordered from high-specificity domains to broader tool categories for tie-breaking.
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
      /\bagent[- ]?skills?\b/i,
      /\bclaude[- ]?skills?\b/i,
      /\bmulti[- ]?agent\b/i,
      /\bcoworkers?\b/i,
      /\bopenbot\b/i,
      /\bagent[- ]?harness\b/i,
      /\bautogen\b/i,
      /\bcrewai\b/i,
      /\blanggraph\b/i,
      /\bworkflow skills\b/i,
    ],
    zhKeywords: ['智能体', 'AI 代理', 'AI代理', '自动化工作流'],
    subCategories: [
      {
        subCategory: 'Agent 框架',
        enPatterns: [
          /\bmulti[- ]?agent\b/i,
          /\bautogen\b/i,
          /\bcrewai\b/i,
          /\blanggraph\b/i,
          /\bagent[- ]?harness\b/i,
          /\bagent[- ]?framework\b/i,
          /\bagentic\b/i,
          /\bsuperagent\b/i,
          /\bopenbot\b/i,
        ],
        zhKeywords: ['智能体框架', '多智能体'],
      },
      {
        subCategory: 'Agent Skills',
        enPatterns: [
          /\bskills?\b/i,
          /\bclaude[- ]?code\b/i,
          /\bcodex\b/i,
          /\bworkflow skills\b/i,
        ],
        zhKeywords: ['技能'],
      },
      {
        subCategory: 'MCP 服务',
        enPatterns: [/\bmcp\b/i, /\bmodel context protocol\b/i],
        zhKeywords: ['MCP'],
      },
      {
        subCategory: '垂直 Agent',
        enPatterns: [
          /\bcoding agent\b/i,
          /\bpenetration\b/i,
          /\bcrawler\b/i,
          /\bscraping\b/i,
          /\boffice\b/i,
          /\bvideo\b/i,
          /\bdesign\b/i,
          /\bassistant\b/i,
        ],
        zhKeywords: ['自主', '接活', '渗透', '办公'],
      },
    ],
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
    subCategories: [
      {
        subCategory: '向量与图数据库',
        enPatterns: [
          /\bvector[- ]?db\b/i,
          /\bvector\b/i,
          /\bqdrant\b/i,
          /\bmilvus\b/i,
          /\bknowledge graph\b/i,
          /\bgraph database\b/i,
        ],
        zhKeywords: ['向量检索', '知识图谱', '图数据库'],
      },
      {
        subCategory: '关系与通用数据库',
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
          /\bsupabase\b/i,
        ],
        zhKeywords: ['数据库'],
      },
    ],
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
      /\bmachine[- ]learning\b/i,
      /\bdeep[- ]learning\b/i,
      /\bembedding\b/i,
      /\bfine[- ]?tun/i,
      /\blangchain\b/i,
      /\bollama\b/i,
      /\bprompts?\b/i,
      /\bgenerative\b/i,
    ],
    zhKeywords: ['人工智能', '大模型', '机器学习', '深度学习', '推理框架', '语音识别'],
    subCategories: [
      {
        subCategory: '大模型与推理',
        enPatterns: [
          /\bllm\b/i,
          /\bgpt\b/i,
          /\bdeepseek\b/i,
          /\bclaude\b/i,
          /\bgemini\b/i,
          /\bopenai\b/i,
          /\binference\b/i,
          /\btransformer\b/i,
          /\bfine[- ]?tun/i,
          /\bollama\b/i,
          /\bmachine[- ]learning\b/i,
          /\bdeep[- ]learning\b/i,
        ],
        zhKeywords: ['大模型', '机器学习', '深度学习', '推理框架'],
      },
      {
        subCategory: '多模态与视觉',
        enPatterns: [
          /\bocr\b/i,
          /\btts\b/i,
          /\basr\b/i,
          /\bdiffusion\b/i,
          /\bimage\b/i,
          /\bvideo\b/i,
          /\bvision\b/i,
          /\bwatermark\b/i,
          /\bpose\b/i,
          /\bgenerative\b/i,
        ],
        zhKeywords: ['语音识别', '图像', '视觉', '视频', '图库'],
      },
      {
        subCategory: 'RAG 与知识库',
        enPatterns: [
          /\brag\b/i,
          /\bembedding\b/i,
          /\blangchain\b/i,
          /\bknowledge\b/i,
          /\bprompts?\b/i,
        ],
        zhKeywords: ['知识库', '检索', '提示词'],
      },
    ],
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
      /\buser interfaces?\b/i,
      /\bweb ui\b/i,
      /\bwebgl\b/i,
      /\bsvg\b/i,
      /\bcanvas\b/i,
      /\bdom\b/i,
      /\bui components?\b/i,
      /\bdesign system\b/i,
      /\bflutter\b/i,
    ],
    zhKeywords: ['前端', '界面', '组件库', '网页'],
    subCategories: [
      {
        subCategory: 'UI 与组件库',
        enPatterns: [
          /\bui\b/i,
          /\buser interfaces?\b/i,
          /\bweb ui\b/i,
          /\btailwind\b/i,
          /\bcss\b/i,
          /\bui components?\b/i,
          /\bdesign system\b/i,
          /\bbootstrap\b/i,
          /\bsvg\b/i,
        ],
        zhKeywords: ['界面', '组件库'],
      },
      {
        subCategory: 'Web 与跨端框架',
        enPatterns: [
          /\bfrontend\b/i,
          /\breact\b/i,
          /\bnext\.?js\b/i,
          /\bvue\b/i,
          /\bsvelte\b/i,
          /\bangular\b/i,
          /\bflutter\b/i,
          /\bwebgl\b/i,
          /\bcanvas\b/i,
          /\bdom\b/i,
        ],
        zhKeywords: ['前端', '网页', '跨端'],
      },
    ],
  },
  {
    category: '后端',
    enPatterns: [
      /\bbackend\b/i,
      /\bserver\b/i,
      /\bgrpc\b/i,
      /\bgraphql\b/i,
      /\bhttp\b/i,
      /\bmicroservice\b/i,
      /\bdistributed\b/i,
      /\bkubernetes\b/i,
      /\bdocker\b/i,
      /\bpaas\b/i,
      /\bself[- ]?host(?:ed|able)?\b/i,
      /\bproxy\b/i,
      /\bauth(?:entication)?\b/i,
      /\bfastapi\b/i,
      /\bweb[- ]?framework\b/i,
    ],
    zhKeywords: ['后端', '服务端', '微服务', '自托管', '身份认证', '分布式'],
    subCategories: [
      {
        subCategory: 'API 与服务框架',
        enPatterns: [
          /\bbackend\b/i,
          /\bserver\b/i,
          /\bgrpc\b/i,
          /\bgraphql\b/i,
          /\bhttp\b/i,
          /\bmicroservice\b/i,
          /\bdistributed\b/i,
          /\bfastapi\b/i,
          /\bweb[- ]?framework\b/i,
          /\bauth(?:entication)?\b/i,
        ],
        zhKeywords: ['后端', '服务端', '微服务', '身份认证', '分布式'],
      },
      {
        subCategory: '运维与自托管',
        enPatterns: [
          /\bkubernetes\b/i,
          /\bdocker\b/i,
          /\bpaas\b/i,
          /\bself[- ]?host(?:ed|able)?\b/i,
          /\bproxy\b/i,
        ],
        zhKeywords: ['自托管', '部署', '运维'],
      },
    ],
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
      /\btesting\b/i,
      /\brecompil/i,
      /\brecomp\b/i,
      /\breverse engineer/i,
      /\bpenetration testing\b/i,
      /\bpentest/i,
      /\bvim\b/i,
      /\bneovim\b/i,
      /\bvscode\b/i,
      /\bffi\b/i,
      /\bmigration\b/i,
    ],
    zhKeywords: ['开发工具', '编辑器', '命令行', '编译器', '安全扫描', '逆向', '渗透'],
    subCategories: [
      {
        subCategory: '命令行与终端',
        enPatterns: [/\bcli\b/i, /\bterminal\b/i, /\bzsh\b/i, /\bshell\b/i],
        zhKeywords: ['命令行', '终端'],
      },
      {
        subCategory: '编辑器与 IDE',
        enPatterns: [/\bide\b/i, /\beditor\b/i, /\bvim\b/i, /\bneovim\b/i, /\bvscode\b/i],
        zhKeywords: ['编辑器'],
      },
      {
        subCategory: '逆向与安全',
        enPatterns: [
          /\bscanner\b/i,
          /\bsecurity\b/i,
          /\brecompil/i,
          /\brecomp\b/i,
          /\breverse engineer/i,
          /\bpenetration testing\b/i,
          /\bpentest/i,
        ],
        zhKeywords: ['安全扫描', '逆向', '渗透'],
      },
      {
        subCategory: '构建与测试',
        enPatterns: [
          /\bsdk\b/i,
          /\bgit\b/i,
          /\bdebug\b/i,
          /\blint\b/i,
          /\bcompiler\b/i,
          /\btesting\b/i,
          /\bffi\b/i,
          /\bmigration\b/i,
        ],
        zhKeywords: ['编译器', '构建', '测试'],
      },
    ],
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
      /\bremote desktop\b/i,
      /\bdownloader\b/i,
      /\bmedia player\b/i,
      /\bemulator\b/i,
      /\bandroid tv\b/i,
      /\bmacos\b/i,
    ],
    zhKeywords: ['效率', '实用工具', '遥控', '清理', '桌面', '笔记', '监控', '自动化', '广告', '模拟器'],
    subCategories: [
      {
        subCategory: '桌面与系统工具',
        enPatterns: [
          /\bmenu bar\b/i,
          /\blauncher\b/i,
          /\bcleaner\b/i,
          /\bdesktop\b/i,
          /\bremote desktop\b/i,
          /\bmedia player\b/i,
          /\bemulator\b/i,
          /\bandroid tv\b/i,
          /\bmacos\b/i,
        ],
        zhKeywords: ['桌面', '清理', '广告', '遥控', '模拟器'],
      },
      {
        subCategory: '自动化与工作流',
        enPatterns: [
          /\bautomation\b/i,
          /\bworkflow\b/i,
          /\btracker\b/i,
          /\bmonitor\b/i,
          /\bdownloader\b/i,
          /\bnotes?\b/i,
        ],
        zhKeywords: ['自动化', '监控', '笔记', '效率'],
      },
    ],
  },
];

function scorePatterns(
  patterns: RegExp[],
  zhKeywords: string[],
  repoName: string,
  topicsText: string,
  descText: string
): number {
  let score = 0;
  for (const pattern of patterns) {
    if (pattern.test(repoName) || pattern.test(topicsText)) {
      score += 3;
    } else if (pattern.test(descText)) {
      score += 2;
    }
  }
  for (const kw of zhKeywords) {
    if (repoName.includes(kw) || topicsText.includes(kw)) {
      score += 3;
    } else if (descText.includes(kw)) {
      score += 2;
    }
  }
  return score;
}

export function detectProjectType(input: {
  repoFullName: string;
  description: string;
  rawTags?: string[];
}): ProjectType {
  const repoName = input.repoFullName.split('/')[1] ?? input.repoFullName;
  const topics = (input.rawTags ?? []).map((t) => t.toLowerCase());
  const desc = input.description.trim();

  if (COLLECTION_NAME_PATTERN.test(repoName)) {
    return 'collection';
  }
  if (topics.some((topic) => COLLECTION_TOPICS.has(topic))) {
    return 'collection';
  }
  if (
    COLLECTION_DESC_PATTERNS.some((pattern) => pattern.test(desc)) ||
    COLLECTION_DESC_ZH_PATTERN.test(desc)
  ) {
    return 'collection';
  }
  return 'project';
}

export function classifyProjectDetail(input: {
  repoFullName: string;
  description: string;
  language?: string | null;
  rawTags?: string[];
}): ClassificationResult {
  const projectType = detectProjectType(input);
  const repoName = (input.repoFullName.split('/')[1] ?? input.repoFullName).replace(
    /[-_]/g,
    ' '
  );
  const topicsText = (input.rawTags ?? []).join(' ').replace(/[-_]/g, ' ');
  const descText = input.description.trim();

  if (!repoName && !topicsText && !descText) {
    return { category: '其他', subCategory: null, projectType };
  }

  // Keep broad programming-resource / book / roadmap collections in '其他'
  const rawRepoName = input.repoFullName.split('/')[1] ?? input.repoFullName;
  if (
    projectType === 'collection' &&
    (GENERAL_COLLECTION_NAME_PATTERN.test(rawRepoName) ||
      GENERAL_COLLECTION_DESC_PATTERN.test(descText))
  ) {
    return { category: '其他', subCategory: null, projectType };
  }

  let bestRule: CategoryRule | null = null;
  let bestScore = 0;

  for (const rule of CATEGORY_RULES) {
    const score = scorePatterns(
      rule.enPatterns,
      rule.zhKeywords,
      repoName,
      topicsText,
      descText
    );
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (!bestRule || bestScore === 0) {
    return { category: '其他', subCategory: null, projectType };
  }

  let bestSubCategory: string | null = null;
  let bestSubScore = 0;
  for (const subRule of bestRule.subCategories) {
    const subScore = scorePatterns(
      subRule.enPatterns,
      subRule.zhKeywords,
      repoName,
      topicsText,
      descText
    );
    if (subScore > bestSubScore) {
      bestSubScore = subScore;
      bestSubCategory = subRule.subCategory;
    }
  }

  return {
    category: bestRule.category,
    subCategory: bestSubCategory,
    projectType,
  };
}

export function classifyProject(input: {
  repoFullName: string;
  description: string;
  language?: string | null;
  rawTags?: string[];
}): Category {
  return classifyProjectDetail(input).category;
}
