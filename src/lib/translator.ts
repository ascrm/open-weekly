const translationCache = new Map<string, string>();

export function hasEnoughChinese(text: string): boolean {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return (matches?.length ?? 0) >= 6;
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
    return trimmed;
  }

  const cached = translationCache.get(trimmed);
  if (cached !== undefined) {
    return cached;
  }

  let translated = '';
  try {
    translated = await translateViaGoogle(trimmed);
  } catch {
    translated = '';
  }

  if (!translated) {
    try {
      translated = await translateViaMyMemory(trimmed);
    } catch {
      translated = '';
    }
  }

  if (translated) {
    translationCache.set(trimmed, translated);
  }
  return translated;
}
