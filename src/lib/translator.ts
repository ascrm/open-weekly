const translationCache = new Map<string, string>();

const PROTECTED_TERMS_REGEX =
  /https?:\/\/[^\s)）]+|\b(?:Discord|GitHub|GitLab|Docker|Kubernetes|Claude Code|Codex|OpenAI|Anthropic|DeepSeek|MCP|CLI|SDK|IDE|LLM|API|RAG|OCR|TTS|ASR|SQL|Blender|Rust|TypeScript|JavaScript|Python|macOS|Linux|Windows|Android|iOS)\b/g;

export function hasEnoughChinese(text: string): boolean {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return (matches?.length ?? 0) >= 6;
}

export function cleanChineseTranslation(text: string): string {
  let cleaned = text.trim();
  if (!cleaned) {
    return '';
  }

  // Strip mistranslated GitHub emoji colons at the start (e.g. "：书籍：")
  cleaned = cleaned.replace(/^[：:][^，。；：\s]{1,10}[：:]\s*/, '');
  cleaned = cleaned.replace(/存储库/g, '仓库');
  cleaned = cleaned.replace(/不和谐\s*[：:]/g, 'Discord:');
  cleaned = cleaned.replace(/不和谐(?=\s*https?:\/\/discord)/gi, 'Discord');
  cleaned = cleaned.replace(/\s+([，。！？；：])/g, '$1');
  cleaned = cleaned.replace(/\s{2,}/g, ' ').trim();
  return cleaned;
}

function preprocessForTranslation(text: string): {
  prepared: string;
  placeholders: string[];
} {
  const withoutEmojis = text
    .replace(/:[a-z0-9_+-]+:/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const placeholders: string[] = [];
  const prepared = withoutEmojis.replace(PROTECTED_TERMS_REGEX, (match) => {
    const idx = placeholders.length;
    placeholders.push(match);
    return `ZX${idx}XZ`;
  });

  return { prepared, placeholders };
}

function restorePlaceholders(text: string, placeholders: string[]): string {
  return text.replace(/\bZX\s*(\d+)\s*XZ\b/gi, (_, idxStr: string) => {
    const idx = Number(idxStr);
    return placeholders[idx] ?? '';
  });
}

async function translateViaGoogle(text: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'open-githubs-weekly-hub' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Google translate HTTP ${res.status}`);
  }
  const data: unknown = await res.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    return '';
  }
  const parts: string[] = [];
  for (const segment of data[0]) {
    if (Array.isArray(segment) && typeof segment[0] === 'string') {
      parts.push(segment[0]);
    }
  }
  return parts.join('').trim();
}

async function translateViaMyMemory(text: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'open-githubs-weekly-hub' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`MyMemory translate HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
  };
  const translated = data.responseData?.translatedText?.trim() ?? '';
  if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING')) {
    return '';
  }
  return translated;
}

export async function translateToChinese(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) {
    return '';
  }
  if (hasEnoughChinese(trimmed)) {
    return cleanChineseTranslation(trimmed);
  }

  const cached = translationCache.get(trimmed);
  if (cached !== undefined) {
    return cached;
  }

  const { prepared, placeholders } = preprocessForTranslation(trimmed);
  if (!prepared) {
    return '';
  }

  let translated = '';
  try {
    translated = await translateViaGoogle(prepared);
  } catch {
    translated = '';
  }

  if (!translated) {
    try {
      translated = await translateViaMyMemory(prepared);
    } catch {
      translated = '';
    }
  }

  if (translated) {
    translated = cleanChineseTranslation(
      restorePlaceholders(translated, placeholders)
    );
    if (translated) {
      translationCache.set(trimmed, translated);
    }
  }
  return translated;
}
