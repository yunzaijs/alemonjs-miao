import { getIoRedis } from '@alemonjs/db';
import { scoreCharacterArtifacts } from './artisMark.js';

const RANK_PREFIX = 'data:alemonjs-miao:rank';
const RANK_TTL = 365 * 24 * 3600;
function rankKey(guildId, type, charId) {
    return `${RANK_PREFIX}:${guildId}:${type}:${charId}`;
}
function cfgKey(guildId) {
    return `${RANK_PREFIX}:${guildId}:cfg`;
}
const DEFAULT_CFG = {
    status: 0,
    number: 15
};
async function readRankConfig(guildId) {
    const redis = getIoRedis();
    if (!redis) {
        return;
    }
    const raw = await redis.get(cfgKey(guildId));
    if (raw === null) {
        return DEFAULT_CFG;
    }
    const cfg = JSON.parse(raw);
    if ((cfg?.status !== 0 && cfg?.status !== 1) || !Number.isInteger(cfg.number) || cfg.number < 5 || cfg.number > 30) {
        throw new Error('群排行配置异常');
    }
    return cfg;
}
async function getRankConfig(guildId) {
    return (await readRankConfig(guildId)) ?? DEFAULT_CFG;
}
async function setRankConfig(guildId, cfg) {
    const redis = getIoRedis();
    if (!redis) {
        return;
    }
    const current = await getRankConfig(guildId);
    const merged = { ...current, ...cfg };
    await redis.set(cfgKey(guildId), JSON.stringify(merged), 'EX', RANK_TTL);
}
function criticalStats(avatar) {
    const read = (keys, name) => {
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
function calcRankValues(avatar) {
    return { mark: scoreCharacterArtifacts(avatar).totalMark, crit: criticalStats(avatar).crit };
}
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
async function editRank(guildId, user, charId, submission) {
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
    return String(await redis.eval(editBoard, 4, rankKey(guildId, 'mark', charId), rankKey(guildId, 'crit', charId), rankKey(guildId, 'owner', charId), cfgKey(guildId), user, submission?.uid ?? '', scores?.mark ?? 0, scores?.crit ?? 0, RANK_TTL));
}
async function getRankList(guildId, type, charId, limit) {
    const redis = getIoRedis();
    if (!redis) {
        return [];
    }
    const key = rankKey(guildId, type, charId);
    const results = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');
    const entries = [];
    for (let i = 0; i < results.length; i += 2) {
        entries.push({
            uid: results[i],
            score: parseFloat(results[i + 1]),
            rank: Math.floor(i / 2) + 1
        });
    }
    return entries;
}
async function resetRank(guildId, charId) {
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

export { calcRankValues, cfgKey, criticalStats, editRank, getRankConfig, getRankList, readRankConfig, resetRank, setRankConfig };
