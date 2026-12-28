import { getIoRedis } from '@alemonjs/db';

type Mode = 'abyss' | 'hard';
type Metric = 'usage' | 'appearance' | 'ownership' | 'constellation';
interface Row {
  name: string;
  star?: number;
  avatar?: string;
  use_rate?: unknown;
  own_rate?: unknown;
  collection?: unknown;
  use?: unknown;
  rank_class?: string;
}
interface ResponseData {
  has_list?: Row[];
  data?: Row[];
  title?: string;
  version?: string;
  last_update?: string;
  update?: string;
  tips?: string;
  code?: number;
}
function value(input: unknown, max: number) {
  if (typeof input !== 'number' && (typeof input !== 'string' || !/^\d+(?:\.\d+)?$/.test(input.trim()))) {
    return;
  }
  const n = Number(input);

  return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
}

export function normalizeRank(raw: ResponseData | null, metric: Metric = 'usage') {
  const rows = raw?.has_list ?? raw?.data;

  if (!raw || !Array.isArray(rows)) {
    return null;
  }
  const sample = typeof raw.tips === 'string' ? Number(raw.tips.match(/有效样本\s*([\d,]+)\s*份/)?.[1]?.replaceAll(',', '')) : 0;
  const data = rows
    .flatMap(row => {
      if (typeof row?.name !== 'string' || !row.name.trim()) {
        return [];
      }
      const usage = value(row.use_rate, 100);
      const ownership = value(row.own_rate, 100);
      const count = value(row.use, sample);
      const average = value(row.collection, 6);
      const appearance = sample > 0 && count !== undefined && Number.isInteger(count) ? (count * 100) / sample : undefined;
      const rate = { usage, appearance, ownership, constellation: average }[metric];

      if (rate === undefined) {
        return [];
      }

      return [
        {
          name: row.name.trim(),
          star: Number(row.star),
          avatar: typeof row.avatar === 'string' ? row.avatar : '',
          use_rate: usage,
          own_rate: ownership,
          collection: average,
          rate,
          rank_class: row.rank_class ?? ''
        }
      ];
    })
    .sort((a, b) => b.rate - a.rate);
  const label = raw.last_update ?? raw.update;
  const update = ['提瓦特小助手', label].filter(Boolean).join(' · ');

  const difficulty = typeof raw.tips === 'string' ? raw.tips.match(/难度[\d&]+(?=总有效样本)/)?.[0] : undefined;

  return { data, update, difficulty, version: raw.version ?? '', title: raw.title ?? '', sample: sample > 0 ? sample : undefined };
}

function usable(raw: ResponseData) {
  return (['usage', 'ownership', 'appearance', 'constellation'] as const).some(metric => normalizeRank(raw, metric)?.data.length);
}
const pending = new Map<Mode, Promise<ResponseData | null>>();

async function fetchRank(mode: Mode): Promise<ResponseData | null> {
  const redis = getIoRedis();
  const key = 'data:miao:lelaer:cache:rank_v3_' + mode;

  try {
    const cached = await redis?.get(key);

    if (cached) {
      const raw = JSON.parse(cached);

      if (usable(raw)) {
        return raw;
      }
    }
  } catch {
    /* 缓存不可读时直接查询 */
  }
  const endpoint = mode === 'hard' ? 'getAbyssRank2.php' : 'getAbyssRank.php';
  const response = await fetch('https://api.lelaer.com/ys/' + endpoint, {
    signal: AbortSignal.timeout(12000),
    redirect: 'error',
    headers: { 'User-Agent': 'MiaoPlugin/3.0', Referer: 'https://www.lelaer.com' }
  });

  if (!response.ok) {
    return null;
  }
  const json = await response.json();

  if (!json || (json.retcode !== undefined && json.retcode !== 0) || (json.code !== undefined && ![0, 200].includes(Number(json.code)))) {
    return null;
  }
  const raw: ResponseData = Array.isArray(json.data) ? json : (json.data ?? json);

  if (!usable(raw)) {
    return null;
  }
  const summary = {
    has_list: raw.has_list,
    data: raw.data,
    title: raw.title,
    version: raw.version,
    update: raw.update,
    last_update: raw.last_update,
    tips: raw.tips
  };

  await redis?.setex?.(key, 3600, JSON.stringify(summary)).catch(() => undefined);

  return summary;
}

export async function getAbyssRank(mode: Mode, metric: Metric) {
  if (!pending.has(mode)) {
    pending.set(
      mode,
      fetchRank(mode)
        .catch(() => null)
        .finally(() => pending.delete(mode))
    );
  }

  return normalizeRank((await pending.get(mode)) ?? null, metric);
}
