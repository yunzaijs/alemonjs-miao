import { getIoRedis } from '@alemonjs/db';

import { parseTeams } from './abyssTeams.js';
type Mode = 'abyss' | 'hard';
type Metric = 'usage' | 'appearance' | 'ownership' | 'constellation';
interface Row {
  name: string;
  star?: number;
  avatar?: string;
  use_rate?: unknown;
  use_rate_old?: unknown;
  own_rate?: unknown;
  collection?: unknown;
  use?: unknown;
  own?: unknown;
  distribution?: number[];
  rank_class?: string;
}
type SourceMode = Mode | 'roles';
interface ResponseData {
  roles?: ReturnType<typeof normalizeRoles>;
  has_list?: Row[];
  data?: Row[];
  title?: string;
  version?: string;
  last_update?: string;
  update?: string;
  tips?: string;
  code?: number;
  result?: unknown;
  teams?: ReturnType<typeof parseTeams>;
}
function value(input: unknown, max: number) {
  if (typeof input !== 'number' && (typeof input !== 'string' || !/^\d+(?:\.\d+)?$/.test(input.trim()))) {
    return;
  }
  const n = Number(input);

  return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
}

// Seven shares are rounded independently to one decimal place by the source.
function distribution(member: Record<string, unknown>, row: Row) {
  const used = value(row.use, Number.MAX_SAFE_INTEGER);

  if (!used || !Number.isSafeInteger(used) || value(member.use, Number.MAX_SAFE_INTEGER) !== used) {
    return;
  }
  const rates: number[] = [];

  for (let i = 0; i <= 6; i++) {
    const rate = value(member['c' + i + '_rate'], 100);

    if (rate === undefined) {
      return;
    }
    rates.push(rate);
  }
  if (Math.abs(rates.reduce((a, b) => a + b, 0) - 100) > 0.351) {
    return;
  }
  const avg = value(row.collection, 6);
  const mean = rates.reduce((sum, n, i) => sum + i * n, 0) / 100;

  if (avg !== undefined && Math.abs(mean - avg) > 0.061) {
    return;
  }

  return rates;
}

// 分级名单可能比持有表多出旅行者。使用来源的显示分级，不能把内部样式 f 直接印为 F。
export function rankedRows(raw: ResponseData) {
  const rows = new Map<string, Row>();
  const base = raw.has_list ?? raw.data;

  if (Array.isArray(base)) {
    for (const r of base) {
      if (typeof r?.name === 'string' && r.name.trim()) {
        rows.set(r.name.trim(), r);
      }
    }
  }
  if (Array.isArray(raw.result)) {
    for (const list of raw.result) {
      if (!Array.isArray(list)) {
        continue;
      }
      for (const r of list) {
        if (typeof r?.name === 'string' && r.use_rate_old !== undefined) {
          const key = r.name.trim();
          const row = rows.get(key);

          if (row && value(r.use_rate, 100) === value(row.use_rate, 100)) {
            rows.set(key, { ...row, use_rate_old: r.use_rate_old });
          }
        }
        if (!Array.isArray(r?.list) || !['S+', 'S', 'A', 'B', 'C', 'F'].includes(r.rank_name)) {
          continue;
        }
        for (const member of r.list) {
          const name = typeof member?.name === 'string' ? member.name.trim() : '';

          if (!name) {
            continue;
          }
          const found = rows.get(name) ?? member;

          rows.set(name, {
            name,
            star: found.star,
            avatar: found.avatar,
            use: found.use,
            own: found.own,
            distribution: distribution(member, found),
            own_rate: found.own_rate,
            collection: found.collection,
            use_rate: found.use_rate,
            use_rate_old: found.use_rate_old,
            rank_class: r.rank_name === 'S+' ? 's1' : r.rank_name.toLowerCase()
          });
        }
      }
    }
  }

  return [...rows.values()];
}

// The combined hard challenge table is not a difficulty-six-only sample.
// Never use the first subset count encountered as the combined denominator.
function sampleInfo(raw: ResponseData) {
  const tips = typeof raw.tips === 'string' ? raw.tips : '';
  const combined = tips.match(/难度\s*(\d+\s*&\s*\d+)\s*总有效样本\s*([\d,]+)\s*份/);
  const digits = combined?.[2] ?? (/难度/.test(tips) ? undefined : tips.match(/有效样本\s*([\d,]+)\s*份/)?.[1]);
  const count = digits && /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(digits) ? Number(digits.replaceAll(',', '')) : 0;
  const sample = count > 0 && Number.isSafeInteger(count) ? count : undefined;
  const difficulty = combined ? '难度' + combined[1].replace(/\s/g, '') : undefined;
  const label = raw.last_update ?? raw.update;

  return { sample, difficulty, version: raw.version ?? '', title: raw.title ?? '', update: ['提瓦特小助手', label].filter(Boolean).join(' · ') };
}
function measures(row: Row, sample?: number) {
  function count(input: unknown) {
    const n = value(input, sample ?? Number.MAX_SAFE_INTEGER);

    return Number.isSafeInteger(n) ? n : undefined;
  }
  const owned = count(row.own);
  const used = count(row.use);
  const appearances = used !== undefined && owned !== undefined && used > owned ? undefined : used;
  const appearance = sample && appearances !== undefined ? (appearances * 100) / sample : undefined;

  return {
    owned,
    appearances,
    appearance,
    use_rate: value(row.use_rate, 100),
    previous: value(row.use_rate_old, 100),
    own_rate: value(row.own_rate, 100),
    collection: used === 0 ? undefined : value(row.collection, 6)
  };
}

export function normalizeRank(raw: ResponseData | null, metric: Metric = 'usage') {
  const rows = raw?.has_list ?? raw?.data;

  if (!raw || !Array.isArray(rows)) {
    return null;
  }
  const meta = sampleInfo(raw);
  const data = rows
    .flatMap(row => {
      if (typeof row?.name !== 'string' || !row.name.trim()) {
        return [];
      }
      const stats = measures(row, meta.sample);
      const rate = { usage: stats.use_rate, ownership: stats.own_rate, appearance: stats.appearance, constellation: stats.collection }[metric];

      if (rate === undefined) {
        return [];
      }

      return [
        {
          name: row.name.trim(),
          star: Number(row.star),
          avatar: typeof row.avatar === 'string' ? row.avatar : '',
          ...stats,
          rate,
          rank_class: row.rank_class ?? ''
        }
      ];
    })
    .sort((a, b) => b.rate - a.rate);

  return { ...meta, data };
}
export function roleSample(raw: ResponseData | null, name: string) {
  const rows = raw?.has_list ?? raw?.data;

  if (!raw || !Array.isArray(rows)) {
    return;
  }
  const row = rows.find(r => typeof r?.name === 'string' && r.name.trim() === name);

  if (!row) {
    return;
  }
  const meta = sampleInfo(raw);

  const stats = measures(row, meta.sample);

  return { ...meta, ...stats, distribution: stats.appearances ? row.distribution : undefined };
}
export async function getRoleSamples(name: string) {
  const [abyss, hard] = await Promise.all([source('abyss'), source('hard')]);

  return [
    { label: '深渊', sample: roleSample(abyss, name) },
    { label: '幽境危战', sample: roleSample(hard, name) }
  ];
}

export function usageChanges(rows: NonNullable<ReturnType<typeof normalizeRank>>['data']) {
  return rows
    .flatMap(row => (row.previous === undefined ? [] : [{ ...row, previous: row.previous, delta: Math.round((row.rate - row.previous) * 100) / 100 }]))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || b.rate - a.rate);
}
function usageItems(input: unknown) {
  if (!Array.isArray(input)) {
    return [];
  }
  const list: { name: string; rate: number }[] = [];

  for (const row of input) {
    const name = typeof row?.name === 'string' ? row.name.trim() : '';
    const rate = value(row?.rate, 100);

    if (name && name.length <= 60 && rate !== undefined && rate > 0 && !list.some(i => i.name === name)) {
      list.push({ name, rate });
    }
  }

  return list.sort((a, b) => b.rate - a.rate).slice(0, 8);
}
export function normalizeRoles(input: unknown) {
  if (!Array.isArray(input)) {
    return [];
  }

  return input.flatMap(row => {
    const name = typeof row?.role === 'string' ? row.role.trim() : '';
    const count = value(row?.role_sum, Number.MAX_SAFE_INTEGER);
    const avg = value(row?.avg_class, 6);

    if (!name || /^旅行者|^(空|荧)$/.test(name) || !count || !Number.isInteger(count) || avg === undefined) {
      return [];
    }
    const rates: number[] = [];

    for (let i = 0; i <= 6; i++) {
      const rate = value(row['c' + i], 100);

      if (rate === undefined) {
        return [];
      }
      rates.push(rate);
    }
    if (Math.abs(rates.reduce((a, b) => a + b, 0) - 100) > 1) {
      return [];
    }

    return [
      {
        name,
        avatar: typeof row.avatar === 'string' ? row.avatar : '',
        star: Number(row.star),
        count,
        avg,
        rates,
        weapons: usageItems(row.weapon),
        sets: usageItems(row.artifacts_set)
      }
    ];
  });
}
export function constellationIndex(text: string) {
  const token = text.match(/角色([0-6零一二三四五六满])命/)?.[1];

  if (!token) {
    return -1;
  }

  return token === '满' ? 6 : /\d/.test(token) ? Number(token) : '零一二三四五六'.indexOf(token);
}
function usable(raw: ResponseData, mode: SourceMode) {
  if (mode === 'roles') {
    return (
      Array.isArray(raw?.roles) &&
      raw.roles.length > 0 &&
      raw.roles.every(
        r => typeof r?.name === 'string' && Number.isFinite(r.avg) && Array.isArray(r.rates) && r.rates.length === 7 && r.rates.every(Number.isFinite)
      )
    );
  }

  return (['usage', 'ownership', 'appearance', 'constellation'] as const).some(metric => normalizeRank(raw, metric)?.data.length);
}
const pending = new Map<SourceMode, Promise<ResponseData | null>>();

async function fetchRank(mode: SourceMode): Promise<ResponseData | null> {
  const redis = getIoRedis();
  const key = 'data:miao:lelaer:cache:' + (mode === 'roles' ? 'roles_v5' : 'rank_v8_' + mode);

  try {
    const cached = await redis?.get(key);

    if (cached) {
      const raw = JSON.parse(cached);

      if (usable(raw, mode)) {
        return raw;
      }
    }
  } catch {
    /* 缓存不可读时直接查询 */
  }
  const endpoint = mode === 'roles' ? 'getRoleAvg.php?star=all&lang=zh-Hans' : mode === 'hard' ? 'getAbyssRank2.php' : 'getAbyssRank.php';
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

  const ranked = mode === 'roles' ? [] : rankedRows(raw);
  const summary: ResponseData =
    mode === 'roles'
      ? { roles: normalizeRoles(raw.result), version: raw.version, last_update: raw.last_update }
      : {
          teams: parseTeams(raw.result, ranked),
          has_list: ranked,
          title: raw.title,
          version: raw.version,
          update: raw.update,
          last_update: raw.last_update,
          tips: raw.tips
        };

  if (!usable(summary, mode)) {
    return null;
  }
  await redis?.setex?.(key, 3600, JSON.stringify(summary)).catch(() => undefined);

  return summary;
}

async function source(mode: SourceMode) {
  if (!pending.has(mode)) {
    pending.set(
      mode,
      fetchRank(mode)
        .catch(() => null)
        .finally(() => pending.delete(mode))
    );
  }

  return (await pending.get(mode)) ?? null;
}
export async function getAbyssRank(mode: Mode, metric: Metric) {
  return normalizeRank(await source(mode), metric);
}
export async function getAbyssTeams(hard = false) {
  const raw = await source(hard ? 'hard' : 'abyss');

  return { teams: raw?.teams ?? [], difficulty: normalizeRank(raw)?.difficulty, version: typeof raw?.version === 'string' ? raw.version : '' };
}

export async function getConstellations(index: number) {
  const raw = await source('roles');
  const rows = (raw?.roles ?? []).map(r => ({ ...r, rate: index < 0 ? r.avg : r.rates[index] })).sort((a, b) => b.rate - a.rate || b.count - a.count);

  return { rows, update: typeof raw?.last_update === 'string' ? raw.last_update : '', version: typeof raw?.version === 'string' ? raw.version : '' };
}

export async function equipmentUsage(name: string) {
  const raw = await source('roles');
  const entry = raw?.roles?.find(row => row.name === name);

  if (!entry || !(entry.weapons?.length || entry.sets?.length)) {
    return;
  }

  return { ...entry, update: typeof raw?.last_update === 'string' ? raw.last_update : '', version: typeof raw?.version === 'string' ? raw.version : '' };
}
