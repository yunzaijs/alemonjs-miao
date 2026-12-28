import { getIoRedis } from '@alemonjs/db';
import { getCharacterFace } from '../../assets/character/index.js';

const GS_GACHA_TYPES = {
    301: '角色活动祈愿',
    302: '武器活动祈愿',
    200: '常驻祈愿',
    500: '集录祈愿'
};
const SR_GACHA_TYPES = {
    11: '角色活动跃迁',
    12: '光锥活动跃迁',
    1: '常驻跃迁',
    21: '联动角色跃迁',
    22: '联动光锥跃迁'
};
const types = (game) => Object.keys(game === 'sr' ? SR_GACHA_TYPES : GS_GACHA_TYPES).map(Number);
const endpoints = {
    hk4e_cn: 'https://public-operation-hk4e.mihoyo.com/gacha_info/api/getGachaLog',
    hk4e_global: 'https://public-operation-hk4e-sg.hoyoverse.com/gacha_info/api/getGachaLog',
    hkrpg_cn: 'https://public-operation-hkrpg.mihoyo.com/common/gacha_record/api/getGachaLog',
    hkrpg_global: 'https://public-operation-hkrpg-sg.hoyoverse.com/common/gacha_record/api/getGachaLog'
};
function parseGachaLink(text) {
    try {
        const url = new URL(text.trim());
        if (url.protocol !== 'https:' ||
            url.username ||
            url.password ||
            url.port ||
            !/(^|\.)(mihoyo\.com|hoyoverse\.com)$/.test(url.hostname) ||
            !/gacha|warp/i.test(url.pathname)) {
            return null;
        }
        const biz = url.searchParams.get('game_biz');
        if (biz !== 'hk4e_cn' && biz !== 'hk4e_global' && biz !== 'hkrpg_cn' && biz !== 'hkrpg_global') {
            return null;
        }
        const keys = url.searchParams.getAll('authkey');
        if (keys.length !== 1 || !keys[0] || /[\s\ufffd%]/.test(keys[0])) {
            return null;
        }
        return { game: biz.startsWith('hk4e') ? 'gs' : 'sr', key: keys[0], biz, region: url.searchParams.get('region') ?? '' };
    }
    catch {
        return null;
    }
}
const expired = new Error('授权失效');
const mismatch = new Error('角色不匹配');
const invalid = new Error('记录不完整');
async function fetchPool(access, uid, type, signal) {
    const items = new Map();
    const cursors = new Set(['0']);
    let cursor = '0';
    for (let page = 1; page <= 101; page++) {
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
        if (access.region) {
            params.set('region', access.region);
        }
        const res = await fetch(endpoints[access.biz] + '?' + params, { redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });
        if (!res.ok) {
            throw invalid;
        }
        const json = (await res.json());
        if (json.retcode === -101 || json.retcode === -100) {
            throw expired;
        }
        const list = json.data?.list;
        if (json.retcode !== 0 || !Array.isArray(list) || list.length > 20 || (page > 100 && list.length)) {
            throw invalid;
        }
        for (const row of list) {
            if (String(row?.uid) !== uid) {
                throw mismatch;
            }
            if (typeof row.id !== 'string' ||
                !/^\d+$/.test(row.id) ||
                !row.name ||
                typeof row.name !== 'string' ||
                typeof row.time !== 'string' ||
                ![3, 4, 5].includes(Number(row.rank_type))) {
                throw invalid;
            }
            const pool = Number(row.gacha_type);
            if (pool !== type && !(type === 301 && pool === 400)) {
                throw invalid;
            }
            items.set(row.id, { id: row.id, name: row.name, time: row.time, itemType: row.item_type, rankType: Number(row.rank_type), gachaType: pool });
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
const commit = `
if (redis.call('GET',KEYS[1]) or '')~=ARGV[1] or (redis.call('GET',KEYS[2]) or '')~=ARGV[2] then return 0 end
redis.call('SET',KEYS[1],ARGV[3])
if ARGV[4]~='' then redis.call('SETEX',KEYS[2],86400,ARGV[4]) end
return 1`;
async function queryGacha(userId, uid, game, access, pool) {
    const redis = getIoRedis();
    const scope = 'data:miao:gacha:v2:' + encodeURIComponent(userId) + ':' + game + ':' + uid;
    const auth = scope + ':auth';
    const [raw, saved] = await redis.mget(scope, auth);
    const pools = raw ? JSON.parse(raw) : {};
    const credential = access ?? (saved ? JSON.parse(saved) : undefined);
    if (!credential) {
        return { pools, notice: raw ? '已保存的记录 · 私聊发送新链接可更新' : '' };
    }
    if (credential.game !== game || !Object.hasOwn(endpoints, credential.biz)) {
        return { pools, notice: '链接游戏不匹配' };
    }
    try {
        const next = { ...pools };
        const signal = AbortSignal.timeout(90000);
        let count = 0;
        for (const type of pool && !access ? [pool] : types(game)) {
            const incoming = await fetchPool(credential, uid, type, signal);
            count += incoming.length;
            const merged = new Map((pools[type] ?? []).map(item => [item.id, item]));
            for (const item of incoming) {
                merged.set(item.id, item);
            }
            next[type] = [...merged.values()].sort((a, b) => (BigInt(b.id) > BigInt(a.id) ? 1 : -1));
        }
        if (!count) {
            return { pools, notice: access ? '链接中没有可核对角色的记录，未导入' : '查询范围内暂无新记录' };
        }
        const ok = await redis.eval(commit, 2, scope, auth, raw ?? '', saved ?? '', JSON.stringify(next), access ? JSON.stringify(access) : '');
        if (!ok) {
            return { pools: JSON.parse((await redis.get(scope)) ?? '{}'), notice: '记录已变化，已读取最新存档' };
        }
        return { pools: next, notice: access ? '已导入当前角色的抽卡记录' : '' };
    }
    catch (error) {
        const reason = error === expired ? '授权已过期，请私聊发送新链接' : error === mismatch ? '链接角色与当前 UID 不一致' : '抽卡查询未完成，请稍后重试';
        return { pools, notice: reason + (raw ? ' · 保留上次记录' : '') };
    }
}
function analyzeGacha(items, gachaType, game) {
    const typeName = game === 'sr' ? (SR_GACHA_TYPES[gachaType] ?? `池${gachaType}`) : (GS_GACHA_TYPES[gachaType] ?? `池${gachaType}`);
    const sorted = [...items].sort((a, b) => (BigInt(b.id) > BigInt(a.id) ? 1 : -1));
    let fiveCount = 0;
    let fourCount = 0;
    let threeCount = 0;
    let pityCount = 0;
    const fiveStarList = [];
    let countSinceLast = 0;
    const reversed = [...sorted].reverse();
    for (const item of reversed) {
        countSinceLast++;
        if (item.rankType === 5) {
            fiveCount++;
            fiveStarList.push({
                name: item.name,
                count: countSinceLast,
                time: item.time,
                itemType: item.itemType,
                faceImg: getCharacterFace(game, item.name),
                rarity: 5
            });
            countSinceLast = 0;
        }
        else if (item.rankType === 4) {
            fourCount++;
        }
        else {
            threeCount++;
        }
    }
    pityCount = countSinceLast;
    fiveStarList.reverse();
    const fiveStarAvg = fiveCount > 0 ? Math.round((sorted.length - pityCount) / fiveCount) : 0;
    return {
        gachaType,
        gachaTypeName: typeName,
        totalCount: sorted.length,
        fiveStarCount: fiveCount,
        fourStarCount: fourCount,
        threeStarCount: threeCount,
        pityCount,
        fiveStarAvg,
        fiveStarList
    };
}
async function prepareGachaArt(analyses, game, prepare) {
    const groups = new Map();
    const targets = new Map();
    for (const analysis of analyses) {
        for (const item of analysis.fiveStarList.slice(0, 12)) {
            if (item.faceImg) {
                continue;
            }
            const kind = item.itemType === '武器' ? 'weapon' : item.itemType === '光锥' ? 'lightCone' : game;
            const batch = groups.get(kind) ?? new Map();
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
function analyzeAllGacha(pools, game, pool) {
    const analyses = (pool ? [pool] : types(game)).filter(t => pools[t]?.length).map(t => analyzeGacha(pools[t], t, game));
    return {
        analyses,
        totalCount: analyses.reduce((sum, a) => sum + a.totalCount, 0),
        totalFive: analyses.reduce((sum, a) => sum + a.fiveStarCount, 0),
        totalFour: analyses.reduce((sum, a) => sum + a.fourStarCount, 0)
    };
}

export { GS_GACHA_TYPES, SR_GACHA_TYPES, analyzeAllGacha, analyzeGacha, parseGachaLink, prepareGachaArt, queryGacha };
