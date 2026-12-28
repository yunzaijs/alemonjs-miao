import { getIoRedis } from '@alemonjs/db';

const BASE_URL = 'https://api.lelaer.com/ys';
const CACHE_PREFIX = 'data:miao:lelaer:cache';
const CACHE_TTL = 3600;
async function cachedFetch(cacheKey, url) {
    const redis = getIoRedis();
    const cached = await redis?.get(`${CACHE_PREFIX}:${cacheKey}`);
    if (cached) {
        return JSON.parse(cached);
    }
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
        await redis?.setex(`${CACHE_PREFIX}:${cacheKey}`, CACHE_TTL, JSON.stringify(data));
        return data;
    }
    catch {
        return null;
    }
}
function normalizeRank(raw) {
    const rows = raw?.has_list ?? raw?.data;
    if (!raw || !Array.isArray(rows)) {
        return null;
    }
    const data = rows.filter(x => x?.name && Number.isFinite(Number(x.use_rate))).map(x => ({ ...x, use_rate: Number(x.use_rate) }));
    return { data, title: raw.title, version: raw.version, update: '提瓦特小助手 · ' + (raw.last_update ?? raw.update ?? '') };
}
async function getAbyssRank(mode = 'abyss') {
    const endpoint = mode === 'hard' ? 'getAbyssRank2.php' : 'getAbyssRank.php';
    return normalizeRank(await cachedFetch('rank_v2_' + mode, BASE_URL + '/' + endpoint));
}
async function getConsStat() {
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

export { getAbyssRank, getConsStat, normalizeRank };
