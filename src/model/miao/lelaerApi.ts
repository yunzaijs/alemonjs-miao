/**
 * 提瓦特小助手 API — 深渊使用率/角色持有率
 */
import { getIoRedis } from '@alemonjs/db';

const BASE_URL = 'https://api.lelaer.com/ys';
const CACHE_PREFIX = 'data:miao:lelaer:cache';
const CACHE_TTL = 3600; // 1 小时缓存

// ─── 深渊使用率数据 ──────────────────────────────────

export interface AbyssRankItem {
  name: string;
  star?: number;
  collection?: number | string;
  use_rate: number;
  own_rate?: number;
  rank_class: string; // "s1" | "s" | "a" | "b" | "f"
}

export interface AbyssRankResult {
  title: string;
  version: string;
  update: string;
  data: AbyssRankItem[];
}

// ─── 角色持有率数据 ──────────────────────────────────

export interface ConsStatItem {
  name: string; // 角色名
  star?: number;
  hold_rate: number; // 持有率
  cons: number[]; // c0-c6 各命座百分比
  avg_cons?: number; // 平均命座
}

export interface ConsStatResult {
  title: string;
  version: string;
  update: string;
  data: ConsStatItem[];
}

// ─── API 调用 ────────────────────────────────────────

async function cachedFetch<T>(cacheKey: string, url: string): Promise<T | null> {
  const redis = getIoRedis();

  // 读缓存
  const cached = await redis?.get(`${CACHE_PREFIX}:${cacheKey}`);

  if (cached) {
    return JSON.parse(cached) as T;
  }

  // 发请求
  try {
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      headers: {
        'User-Agent': 'MiaoPlugin/3.0',
        Referer: 'https://www.lelaer.com'
      }
    });

    if (!resp.ok) {
      return null;
    }

    const json = await resp.json();

    if (!json || (json.retcode !== undefined && json.retcode !== 0)) {
      return null;
    }

    const data = Array.isArray(json.data) ? json : (json.data ?? json);

    // 写缓存
    await redis?.setex(`${CACHE_PREFIX}:${cacheKey}`, CACHE_TTL, JSON.stringify(data));

    return data as T;
  } catch {
    return null;
  }
}

/**
 * 获取深渊使用率排行
 * @param mode 'abyss' = 深渊 | 'hard' = 幽境危战
 */
interface RankResponse extends AbyssRankResult {
  has_list?: AbyssRankItem[];
  last_update?: string;
}

export function normalizeRank(raw: RankResponse | null): AbyssRankResult | null {
  const rows = raw?.has_list ?? raw?.data;

  if (!raw || !Array.isArray(rows)) {
    return null;
  }
  const data = rows.filter(x => x?.name && Number.isFinite(Number(x.use_rate))).map(x => ({ ...x, use_rate: Number(x.use_rate) }));

  return { data, title: raw.title, version: raw.version, update: '提瓦特小助手 · ' + (raw.last_update ?? raw.update ?? '') };
}

export async function getAbyssRank(mode: 'abyss' | 'hard' = 'abyss'): Promise<AbyssRankResult | null> {
  const endpoint = mode === 'hard' ? 'getAbyssRank2.php' : 'getAbyssRank.php';

  return normalizeRank(await cachedFetch<RankResponse>('rank_v2_' + mode, BASE_URL + '/' + endpoint));
}

// 同一批深渊样本提供持有率与登场角色的平均命座。
export async function getConsStat(): Promise<ConsStatResult | null> {
  const rank = await getAbyssRank();

  if (!rank) {
    return null;
  }
  const data = rank.data
    .filter(x => x.own_rate !== undefined && x.own_rate !== null && Number.isFinite(Number(x.own_rate)))
    .map(x => ({
      name: x.name,
      star: x.star,
      hold_rate: Number(x.own_rate),
      avg_cons: Number.isFinite(Number(x.collection)) ? Number(x.collection) : undefined,
      cons: []
    }));

  return { ...rank, data, update: rank.update + ' · 仅统计深渊样本，平均命座仅含登场角色' };
}
