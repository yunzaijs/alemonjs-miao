/**
 * 原神/星铁/绝区零 抽卡记录 API + Redis 存储
 */
import { parseArchive, sameRecord } from './gachaArchive.js';
import { getIoRedis } from '@alemonjs/db';
import { getCharacterFace } from '@src/assets/character/index.js';

// ─── 抽卡记录数据结构 ────────────────────────────────

export interface GachaItem {
  itemId?: string;
  id: string;
  name: string;
  itemType: string; // "角色" | "武器" | "光锥"
  rankType: number; // 原神、星铁 3–5，绝区零 2–4
  gachaType: number;
  time: string; // YYYY-MM-DD HH:mm:ss
}

// ─── 卡池类型 ────────────────────────────────────────

export const GS_GACHA_TYPES: Record<number, string> = {
  301: '角色活动祈愿',
  302: '武器活动祈愿',
  200: '常驻祈愿',
  500: '集录祈愿'
};

export const SR_GACHA_TYPES: Record<number, string> = {
  11: '角色活动跃迁',
  12: '光锥活动跃迁',
  1: '常驻跃迁',
  21: '联动角色跃迁',
  22: '联动光锥跃迁'
};

export const ZZZ_GACHA_TYPES: Record<number, string> = {
  1001: '常驻频段',
  2001: '独家频段',
  3001: '音擎频段',
  5001: '邦布频段',
  12001: '独家重映',
  13001: '音擎回响'
};
const zzzBase: Record<number, string> = { 1001: '1', 2001: '2', 3001: '3', 5001: '5', 12001: '102', 13001: '103' };

type Game = 'gs' | 'sr' | 'zzz';
const names = (game: string) => (game === 'zzz' ? ZZZ_GACHA_TYPES : game === 'sr' ? SR_GACHA_TYPES : GS_GACHA_TYPES);

export type GachaReader = { page: (type: number, cursor: string) => Promise<GachaItem[]>; current: () => Promise<boolean> };
export type ImportRow = { name: string; received: number; added: number; total: number };
export type SyncOptions = { preview?: boolean; full?: boolean; archive?: string; reader?: GachaReader; local?: boolean; current?: () => Promise<boolean> };

type Pools = Record<number, GachaItem[]>;
const types = (game: Game) => Object.keys(names(game)).map(Number);
const endpoints = {
  nap_cn: 'https://public-operation-common.mihoyo.com/common/gacha_record/api/getGachaLog',
  nap_global: 'https://public-operation-common-sg.hoyoverse.com/common/gacha_record/api/getGachaLog',
  hk4e_cn: 'https://public-operation-hk4e.mihoyo.com/gacha_info/api/getGachaLog',
  hk4e_global: 'https://public-operation-hk4e-sg.hoyoverse.com/gacha_info/api/getGachaLog',
  hkrpg_cn: 'https://public-operation-hkrpg.mihoyo.com/common/gacha_record/api/getGachaLog',
  hkrpg_global: 'https://public-operation-hkrpg-sg.hoyoverse.com/common/gacha_record/api/getGachaLog'
};

export type Access = { game: Game; biz: keyof typeof endpoints; key: string; region: string; gachaId?: string };

export function parseGachaLink(text: string): Access | null {
  try {
    const url = new URL(text.trim());

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !/(^|\.)(mihoyo\.com|hoyoverse\.com)$/.test(url.hostname) ||
      !/gacha|warp/i.test(url.pathname)
    ) {
      return null;
    }
    const biz = url.searchParams.get('game_biz');

    if (url.searchParams.getAll('game_biz').length !== 1 || url.searchParams.getAll('region').length > 1) {
      return null;
    }
    const region = url.searchParams.get('region') ?? '';

    if ((biz === 'nap_cn' && region !== 'prod_gf_cn') || (biz === 'nap_global' && !/^prod_gf_(us|jp|eu|sg)$/.test(region))) {
      return null;
    }
    if (biz !== 'nap_cn' && biz !== 'nap_global' && biz !== 'hk4e_cn' && biz !== 'hk4e_global' && biz !== 'hkrpg_cn' && biz !== 'hkrpg_global') {
      return null;
    }
    const keys = url.searchParams.getAll('authkey');

    if (keys.length !== 1 || !keys[0] || /[\s\ufffd%]/.test(keys[0])) {
      return null;
    }

    const ids = url.searchParams.getAll('gacha_id');

    if (biz.startsWith('nap_') && ids.length && (ids.length > 1 || !/^[a-zA-Z0-9_-]{1,100}$/.test(ids[0]))) {
      return null;
    }

    return {
      ...(biz.startsWith('nap_') && ids.length ? { gachaId: ids[0] } : {}),
      game: biz.startsWith('nap_') ? 'zzz' : biz.startsWith('hk4e') ? 'gs' : 'sr',
      key: keys[0],
      biz,
      region
    };
  } catch {
    return null;
  }
}

const expired = new Error('授权失效');
const mismatch = new Error('角色不匹配');
const invalid = new Error('记录不完整');

async function fetchPool(access: Access, uid: string, type: number, signal: AbortSignal, full = false) {
  const items = new Map<string, GachaItem>();
  const cursors = new Set(['0']);
  let cursor = '0';

  for (let page = 1; page <= (full ? 251 : 101); page++) {
    const params = new URLSearchParams({
      authkey_ver: '1',
      sign_type: '2',
      auth_appid: 'webview_gacha',
      gacha_type: String(type),
      page: String(page),
      size: '20',
      end_id: cursor,
      game_biz: access.biz,
      lang: 'zh-cn',
      authkey: access.key
    });

    if (access.game === 'zzz') {
      const base = zzzBase[type];

      if (!base) {
        throw invalid;
      }
      params.set('init_log_gacha_type', String(type));
      params.set('init_log_gacha_base_type', base);
      params.set('real_gacha_type', base);
      params.set('timestamp', String(Math.floor(Date.now() / 1000)));
      params.set('device_type', 'mobile');
      params.set('plat_type', 'ios');
    }
    if (access.game === 'zzz' && access.gachaId) {
      params.set('gacha_id', access.gachaId);
    }
    if (access.region) {
      params.set('region', access.region);
    }
    const res = await fetch(endpoints[access.biz] + '?' + params, { redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });

    if (!res.ok) {
      throw invalid;
    }
    const json = (await res.json()) as { retcode: number; data?: { list?: unknown; region?: string } };

    if (json.retcode === -101 || json.retcode === -100) {
      throw expired;
    }
    if (access.game === 'zzz' && json.data?.region && json.data.region !== access.region) {
      throw mismatch;
    }
    const list = json.data?.list;

    if (json.retcode !== 0 || !Array.isArray(list) || list.length > 20 || (page > 100 && list.length)) {
      throw invalid;
    }
    for (const row of list) {
      if (String(row?.uid) !== uid) {
        throw mismatch;
      }
      if (
        typeof row.id !== 'string' ||
        !/^\d+$/.test(row.id) ||
        (access.game === 'zzz' &&
          (!/^[1-9]\d{0,39}$/.test(row.id) ||
            typeof row.item_type !== 'string' ||
            !row.item_type.trim() ||
            !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(row.time))) ||
        !row.name ||
        typeof row.name !== 'string' ||
        typeof row.time !== 'string' ||
        !(access.game === 'zzz' ? [2, 3, 4] : [3, 4, 5]).includes(Number(row.rank_type))
      ) {
        throw invalid;
      }
      const pool = Number(row.gacha_type);

      if (pool !== type && !(type === 301 && pool === 400) && !(access.game === 'zzz' && String(pool) === zzzBase[type])) {
        throw invalid;
      }
      items.set(row.id, {
        ...(typeof row.item_id === 'string' && /^[1-9]\d{0,19}$/.test(row.item_id) ? { itemId: row.item_id } : {}),
        id: row.id,
        name: row.name,
        time: row.time,
        itemType: row.item_type,
        rankType: Number(row.rank_type),
        gachaType: access.game === 'zzz' ? type : pool
      });
    }
    if (list.length < 20) {
      return [...items.values()];
    }
    cursor = list.at(-1).id;
    if (cursors.has(cursor)) {
      throw invalid;
    }
    cursors.add(cursor);
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  throw invalid;
}

// 旧键只有 UID，无法可靠推断授权人，禁止从共享键自动继承记录或凭据。
const commit = `
if (redis.call('GET',KEYS[1]) or '')~=ARGV[1] or (redis.call('GET',KEYS[2]) or '')~=ARGV[2] then return 0 end
redis.call('SET',KEYS[1],ARGV[3])
if ARGV[4]~='' then redis.call('SETEX',KEYS[2],86400,ARGV[4]) end
return 1`;

async function readChannel(reader: GachaReader, type: number, signal: AbortSignal) {
  const all: GachaItem[] = [];
  const cursors = new Set<string>();
  let cursor = '0';

  for (let i = 0; i <= 100; i++) {
    if (signal.aborted || cursors.has(cursor)) {
      throw invalid;
    }
    cursors.add(cursor);
    const rows = await reader.page(type, cursor);

    if (!rows.length) {
      return all;
    }
    if (rows.some(x => x.gachaType !== type || !/^\d+$/.test(x.id) || ![2, 3, 4].includes(x.rankType))) {
      throw invalid;
    }
    all.push(...rows);
    cursor = rows[rows.length - 1].id;
  }
  throw invalid;
}
export async function queryGacha(userId: string, uid: string, game: Game, access?: Access, pool?: number, options: SyncOptions = {}) {
  const redis = getIoRedis();
  const scope = 'data:miao:gacha:v2:' + encodeURIComponent(userId) + ':' + game + ':' + uid;
  const auth = scope + ':auth';
  const [raw, saved] = await redis.mget(scope, auth);
  const pools: Pools = raw ? JSON.parse(raw) : {};
  const credential: Access | undefined = access ?? (saved ? JSON.parse(saved) : undefined);

  const reader = options.reader;

  if (options.preview && !options.archive) {
    return { pools, notice: '校验需要附带 JSON 记录。' };
  }
  if (options.local) {
    return { pools, notice: '' };
  }
  const archive = options.archive !== undefined && game !== 'zzz' ? parseArchive(options.archive, game, uid, types(game)) : undefined;

  if (typeof archive === 'string') {
    return { pools, notice: archive };
  }
  if (!archive && !credential && !reader) {
    return { pools, notice: raw ? '已保存的记录 · 私聊发送新链接可更新' : '' };
  }
  if (
    !archive &&
    !reader &&
    credential &&
    (credential.game !== game || !Object.hasOwn(endpoints, credential.biz) || credential.biz.startsWith('nap_') !== (game === 'zzz'))
  ) {
    return { pools, notice: '链接游戏不匹配' };
  }
  try {
    const next = { ...pools };
    const signal = AbortSignal.timeout(options.full ? 240000 : 90000);
    let count = 0;
    let added = 0;
    const receipt: ImportRow[] = [];

    for (const type of pool && !access ? [pool] : types(game)) {
      const incoming = archive
        ? (archive[type] ?? [])
        : reader
          ? await readChannel(reader, type, signal)
          : await fetchPool(credential!, uid, type, signal, options.full);

      count += incoming.length;
      const merged = new Map((pools[type] ?? []).map(item => [item.id, item]));

      const before = merged.size;

      for (const item of incoming) {
        const old = merged.get(item.id);

        if (archive && old) {
          if (!sameRecord(old, item)) {
            return { pools, notice: '历史记录与已有存档冲突，整批未导入。' };
          }
          if (!old.itemId && item.itemId) {
            merged.set(item.id, { ...old, itemId: item.itemId });
          }
          continue;
        }
        if (!merged.has(item.id)) {
          added++;
        }
        merged.set(item.id, item);
      }
      receipt.push({ name: names(game)[type], received: incoming.length, added: merged.size - before, total: merged.size });
      next[type] = [...merged.values()].sort((a, b) => (BigInt(b.id) > BigInt(a.id) ? 1 : -1));
    }
    if (!count) {
      return { pools, notice: access ? '链接中没有可核对角色的记录，未导入' : '查询范围内暂无新记录' };
    }
    if ((reader && !(await reader.current())) || (options.current && !(await options.current()))) {
      throw mismatch;
    }
    if (options.preview) {
      return { pools, receipt, notice: '只读预检，未修改存档。' };
    }
    const ok = await redis.eval(commit, 2, scope, auth, raw ?? '', saved ?? '', JSON.stringify(next), access ? JSON.stringify(access) : '');

    if (!ok) {
      return { pools: JSON.parse((await redis.get(scope)) ?? '{}') as Pools, notice: '记录已变化，已读取最新存档' };
    }

    return { pools: next, receipt, notice: game === 'zzz' ? '本次新增 ' + added + ' 条调频记录' : access ? '已导入当前角色的抽卡记录' : '' };
  } catch (error) {
    const reason = error === expired ? '授权已过期，请私聊发送新链接' : error === mismatch ? '链接角色与当前 UID 不一致' : '抽卡查询未完成，请稍后重试';

    return { pools, notice: (options.full ? '全量同步中止，未写入。' : '') + reason + (raw ? ' · 保留上次记录' : '') };
  }
}
// ─── 数据分析 ────────────────────────────────────────

export interface GachaAnalysis {
  gachaType: number;
  gachaTypeName: string;
  totalCount: number;
  fiveStarCount: number;
  fourStarCount: number;
  threeStarCount: number;
  /** 距上次五星已抽数 */
  pityCount: number;
  /** 平均出金抽数 */
  fiveStarAvg: number;
  samples: number;
  bins: number[];
  best: number;
  pityLabel: string;
  /** 五星列表 (新→旧) */
  fiveStarList: {
    id?: string;
    name: string;
    partial: boolean;
    count: number; // 本次花了多少抽
    time: string;
    itemType?: string;
    faceImg?: string;
    rarity: number;
  }[];
}

/** 分析一个卡池的抽卡数据 */
export function analyzeGacha(items: GachaItem[], gachaType: number, game: string): GachaAnalysis {
  const typeName = names(game)[gachaType] ?? '池' + gachaType;
  const top = game === 'zzz' ? 4 : 5;

  // items 按 id 降序 (新的在前)
  const sorted = [...items].sort((a, b) => (BigInt(b.id) > BigInt(a.id) ? 1 : -1));

  let fiveCount = 0;
  let fourCount = 0;
  let threeCount = 0;
  let pityCount = 0;

  const fiveStarList: GachaAnalysis['fiveStarList'] = [];
  let countSinceLast = 0;

  // 从旧到新遍历来计算每个五星的抽数
  const reversed = [...sorted].reverse();

  for (const item of reversed) {
    countSinceLast++;

    if (item.rankType === top) {
      fiveCount++;
      fiveStarList.push({
        id: item.id,
        name: item.name,
        partial: fiveCount === 1,
        count: countSinceLast,
        time: item.time,
        itemType: item.itemType,
        faceImg: getCharacterFace(game as 'gs' | 'sr' | 'zzz', item.name),
        rarity: top
      });
      countSinceLast = 0;
    } else if (item.rankType === top - 1) {
      fourCount++;
    } else {
      threeCount++;
    }
  }

  // pityCount = 从最新记录到上一个五星的抽数
  pityCount = countSinceLast;

  // 反转 fiveStarList 使新的在前
  fiveStarList.reverse();

  // 最早一段可能被官方记录期限截断，只统计有两个出金端点的间隔。
  const complete = fiveStarList.filter(x => !x.partial);
  const samples = complete.length;
  const bins = [0, 0, 0, 0, 0];
  let best = 0;
  let total = 0;

  for (const { count } of complete) {
    bins[count <= 20 ? 0 : count <= 40 ? 1 : count <= 60 ? 2 : count <= 75 ? 3 : 4]++;
    total += count;
    best = best ? Math.min(count, best) : count;
  }
  const fiveStarAvg = samples ? Number((total / samples).toFixed(1)) : 0;
  const pityLabel = (fiveCount ? '' : '≥') + pityCount;

  return {
    gachaType,
    gachaTypeName: typeName,
    totalCount: sorted.length,
    fiveStarCount: fiveCount,
    fourStarCount: fourCount,
    threeStarCount: threeCount,
    pityCount,
    fiveStarAvg,
    samples,
    bins,
    best,
    pityLabel,
    fiveStarList
  };
}

type Icon = { name: string; icon?: string };
type Gallery = Game | 'weapon' | 'lightCone' | 'buddy' | 'wEngine';
export async function prepareGachaArt(analyses: GachaAnalysis[], game: Game, prepare: (items: Icon[], kind: Gallery) => Promise<void>) {
  const groups = new Map<Gallery, Map<string, Icon>>();
  const targets = new Map<GachaAnalysis['fiveStarList'][number], Icon>();

  for (const analysis of analyses) {
    for (const item of analysis.fiveStarList.slice(0, 12)) {
      if (item.faceImg) {
        continue;
      }
      const kind =
        item.itemType === '音擎'
          ? 'wEngine'
          : item.itemType === '邦布'
            ? 'buddy'
            : item.itemType === '武器'
              ? 'weapon'
              : item.itemType === '光锥'
                ? 'lightCone'
                : game;
      const batch = groups.get(kind) ?? new Map<string, Icon>();
      const icon = batch.get(item.name) ?? { name: item.name };

      batch.set(item.name, icon);
      groups.set(kind, batch);
      targets.set(item, icon);
    }
  }
  await Promise.allSettled([...groups].map(([kind, batch]) => prepare([...batch.values()], kind)));
  for (const [item, entry] of targets) {
    item.faceImg = entry.icon;
  }
}

/** 获取全部卡池的汇总统计 */
export function analyzeAllGacha(pools: Pools, game: Game, pool?: number) {
  const analyses = (pool ? [pool] : types(game)).filter(t => pools[t]?.length).map(t => analyzeGacha(pools[t], t, game));

  return {
    analyses,
    totalCount: analyses.reduce((sum, a) => sum + a.totalCount, 0),
    totalFive: analyses.reduce((sum, a) => sum + a.fiveStarCount, 0),
    totalFour: analyses.reduce((sum, a) => sum + a.fourStarCount, 0)
  };
}
