/**
 * 群内排名系统 — 基于 Redis Sorted Set
 *
 * 排名维度:
 * - mark: 圣遗物总评分
 * - crit: 双爆副词条合计
 *
 * Key 格式: data:alemonjs-miao:rank:{guildId}:{type}:{charId}
 * 配置 Key: data:alemonjs-miao:rank:{guildId}:cfg
 */
import { getIoRedis } from '@alemonjs/db';
import { scoreCharacterArtifacts } from './artisMark';
import type { ProfileAvatar } from './enka';

const RANK_PREFIX = 'data:alemonjs-miao:rank';
const RANK_TTL = 365 * 24 * 3600; // 365 天

// ─── Key 生成 ────────────────────────────────────────

function rankKey(guildId: string, type: string, charId: number): string {
  return `${RANK_PREFIX}:${guildId}:${type}:${charId}`;
}

export function cfgKey(guildId: string): string {
  return `${RANK_PREFIX}:${guildId}:cfg`;
}

// ─── 排名配置 ────────────────────────────────────────

export interface RankConfig {
  status: number; // 0=开启, 1=关闭
  number: number; // 排行榜人数 (5-30)
}

const DEFAULT_CFG: RankConfig = {
  status: 0,
  number: 15
};

export async function readRankConfig(guildId: string): Promise<RankConfig | undefined> {
  const redis = getIoRedis();

  if (!redis) {
    return;
  }
  const raw = await redis.get(cfgKey(guildId));

  if (raw === null) {
    return DEFAULT_CFG;
  }
  const cfg = JSON.parse(raw) as RankConfig;

  if ((cfg?.status !== 0 && cfg?.status !== 1) || !Number.isInteger(cfg.number) || cfg.number < 5 || cfg.number > 30) {
    throw new Error('群排行配置异常');
  }

  return cfg;
}
export async function getRankConfig(guildId: string): Promise<RankConfig> {
  return (await readRankConfig(guildId)) ?? DEFAULT_CFG;
}

export async function setRankConfig(guildId: string, cfg: Partial<RankConfig>): Promise<void> {
  const redis = getIoRedis();

  if (!redis) {
    return;
  }

  const current = await getRankConfig(guildId);
  const merged = { ...current, ...cfg };

  await redis.set(cfgKey(guildId), JSON.stringify(merged), 'EX', RANK_TTL);
}

// ─── 排名值计算 ──────────────────────────────────────

export interface RankValue {
  mark: number; // 圣遗物总分
  crit?: number; // 缺少任一属性时不更新双暴榜
}

/** 计算角色的排名值 */
export function criticalStats(avatar: ProfileAvatar) {
  const read = (keys: string[], name: string) => {
    const stat = avatar.stats?.find(s => keys.includes(s.key) || s.name === name);

    if (!stat || !/^[-+]?\d+(?:\.\d+)?%?$/.test(stat.value.trim())) {
      return;
    }
    const value = Number.parseFloat(stat.value);

    return Number.isFinite(value) ? value : undefined;
  };
  const critRate = read(['critRate', 'cpct', 'crit_rate'], '暴击率');
  const critDmg = read(['critDmg', 'cdmg', 'crit_dmg'], '暴击伤害');
  const crit = critRate === undefined || critDmg === undefined ? undefined : Math.round((critRate + critDmg) * 10) / 10;

  return { critRate, critDmg, crit };
}
export function calcRankValues(avatar: ProfileAvatar): RankValue {
  return { mark: scoreCharacterArtifacts(avatar).totalMark, crit: criticalStats(avatar).crit };
}

// ─── 排名数据操作 ────────────────────────────────────

export interface RankEntry {
  uid: string;
  score: number;
  rank: number; // 1-based
}

// 一个提交者在本群每个角色只保留一个 UID。撤回按提交者查找，不依赖当前绑定。
const editBoard = `
local owner = 'user:' .. ARGV[1]
local prev = redis.call('HGET', KEYS[3], owner)
local uid = ARGV[2]
if uid ~= '' then
  local cfg = redis.call('GET',KEYS[4])
  if cfg and cjson.decode(cfg).status ~= 0 then return 'closed' end
  local other = redis.call('HGET', KEYS[3], 'uid:' .. uid)
  if other and other ~= owner then return 'occupied' end
end
if prev then
  redis.call('ZREM', KEYS[1], prev)
  redis.call('ZREM', KEYS[2], prev)
  redis.call('HDEL', KEYS[3], owner, 'uid:' .. prev)
end
if uid == '' then
  if prev then return 'removed' end
  return 'absent'
end
redis.call('ZADD', KEYS[1], ARGV[3], uid)
redis.call('ZADD', KEYS[2], ARGV[4], uid)
redis.call('HSET', KEYS[3], owner, uid, 'uid:' .. uid, owner)
for i=1,3 do redis.call('EXPIRE', KEYS[i], ARGV[5]) end
return 'saved'
`;

export async function editRank(guildId: string, user: string, charId: number, submission?: { uid: string; avatar: ProfileAvatar }) {
  const redis = getIoRedis();

  if (!redis || !user || !guildId || !Number.isSafeInteger(charId) || charId <= 0) {
    return 'unavailable';
  }
  if (submission && (!/^\d{9,10}$/.test(submission.uid) || submission.avatar.id !== charId || !submission.avatar.artifacts?.length)) {
    return 'invalid';
  }
  const scores = submission ? calcRankValues(submission.avatar) : undefined;

  if (scores && (!Number.isFinite(scores.mark) || !Number.isFinite(scores.crit))) {
    return 'invalid';
  }

  return String(
    await redis.eval(
      editBoard,
      4,
      rankKey(guildId, 'mark', charId),
      rankKey(guildId, 'crit', charId),
      rankKey(guildId, 'owner', charId),
      cfgKey(guildId),
      user,
      submission?.uid ?? '',
      scores?.mark ?? 0,
      scores?.crit ?? 0,
      RANK_TTL
    )
  );
}

/**
 * 查询某个角色的排行榜
 * @param type 'mark' | 'crit'
 * @param limit 返回前 N 名
 */
export async function getRankList(guildId: string, type: string, charId: number, limit: number): Promise<RankEntry[]> {
  const redis = getIoRedis();

  if (!redis) {
    return [];
  }

  const key = rankKey(guildId, type, charId);
  // ZREVRANGE 获取降序排名 (高分在前)
  const results = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');

  const entries: RankEntry[] = [];

  for (let i = 0; i < results.length; i += 2) {
    entries.push({
      uid: results[i],
      score: parseFloat(results[i + 1]),
      rank: Math.floor(i / 2) + 1
    });
  }

  return entries;
}

/**
 * 重置某角色或全部排名
 * @param charId 传 null 时重置全部
 */
export async function resetRank(guildId: string, charId: number | null): Promise<number> {
  const redis = getIoRedis();

  if (!redis) {
    return 0;
  }

  if (charId !== null) {
    const keys = ['mark', 'crit', 'owner'].map(type => rankKey(guildId, type, charId));

    let count = 0;

    for (const k of keys) {
      count += await redis.del(k);
    }

    return count;
  }

  // 清理本群评分、双暴榜和提交者索引，保留同前缀下的 cfg。
  const boards = ['mark', 'crit', 'owner'].map(type => `${RANK_PREFIX}:${guildId}:${type}:`);
  const pattern = `${RANK_PREFIX}:${guildId}:*`;
  let cursor = '0';
  let totalDeleted = await redis.del('data:alemonjs-miao:planet:rank:' + guildId);

  do {
    const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);

    cursor = nextCursor;

    const targets = keys.filter(key => boards.some(prefix => key.startsWith(prefix) && /^\d+$/.test(key.slice(prefix.length))));

    if (targets.length > 0) {
      totalDeleted += await redis.del(...targets);
    }
  } while (cursor !== '0');

  return totalDeleted;
}

// 结算前再次验证所有权、榜单开关和原得分，避免覆盖撤回或新提交。
const rescore = `
local cfg=redis.call('GET',KEYS[4])
if cfg and cjson.decode(cfg).status~=0 then return 0 end
if redis.call('HGET',KEYS[3],'uid:'..ARGV[1])~=ARGV[2] or redis.call('HGET',KEYS[3],ARGV[2])~=ARGV[1] then return 0 end
for i=1,2 do if redis.call('ZSCORE',KEYS[i],ARGV[1])~=ARGV[i+2] then return 0 end end
for i=1,2 do redis.call('ZADD',KEYS[i],'XX',ARGV[i+4],ARGV[1]) end
return 1`;

export async function refreshBoard(guild: string, id: number, page: number, load: (uid: string) => Promise<ProfileAvatar | undefined>) {
  const redis = getIoRedis();
  const keys = ['mark', 'crit', 'owner'].map(type => rankKey(guild, type, id));
  const owners = await redis.hgetall(keys[2]);
  const uids = Object.keys(owners)
    .filter(k => /^uid:\d{9,10}$/.test(k) && owners[owners[k]] === k.slice(4))
    .sort()
    .map(k => k.slice(4));
  const pages = Math.max(1, Math.ceil(uids.length / 4));

  if (page < 1 || page > pages || !Number.isInteger(page)) {
    throw Error('page');
  }
  const batch = uids.slice((page - 1) * 4, page * 4);
  const results = await Promise.allSettled(
    batch.map(async uid => {
      const old = await Promise.all([redis.zscore(keys[0], uid), redis.zscore(keys[1], uid)]);

      if (old.some(v => v === null)) {
        return false;
      }
      const a = await load(uid);

      if (!a?.artifacts?.length || a.id !== id) {
        return false;
      }
      const next = calcRankValues(a);

      if (!Number.isFinite(next.mark) || !Number.isFinite(next.crit)) {
        return false;
      }

      return (
        Number(
          await redis.eval(rescore, 4, ...keys, cfgKey(guild), uid, owners['uid:' + uid], String(old[0]), String(old[1]), Number(next.mark), Number(next.crit))
        ) === 1
      );
    })
  );

  return { pages, count: batch.length, updated: results.filter(x => x.status === 'fulfilled' && x.value).length };
}
