import { analyzeAllGacha, ZZZ_GACHA_TYPES } from './gachaLog.js';

const order = [2001, 3001, 1001, 5001, 12001, 13001];
function frequency(text) {
    if (/独家重映/.test(text)) {
        return 12001;
    }
    if (/音擎回响/.test(text)) {
        return 13001;
    }
    if (/音擎/.test(text)) {
        return 3001;
    }
    if (/常驻/.test(text)) {
        return 1001;
    }
    if (/邦布/.test(text)) {
        return 5001;
    }
    if (/代理人|角色|独家/.test(text)) {
        return 2001;
    }
    return 0;
}
function frequencyReport(pools, text, uid, notice) {
    const pool = frequency(text);
    const showAll = text.includes('记录') && !/刷新|更新/.test(text);
    const summary = analyzeAllGacha(pools, 'zzz', pool || undefined);
    const channels = (pool ? [pool] : order).map(id => {
        const a = summary.analyses.find(x => x.gachaType === id);
        const count = a?.totalCount ?? 0;
        return {
            id,
            title: ZZZ_GACHA_TYPES[id],
            count,
            top: a?.fiveStarCount ?? 0,
            since: a?.pityCount ?? 0,
            avg: a?.fiveStarCount ? ((count - a.pityCount) / a.fiveStarCount).toFixed(1) : ''
        };
    });
    let first = '', last = '';
    const entries = (pool ? [pool] : order)
        .flatMap(id => {
        const a = summary.analyses.find(x => x.gachaType === id);
        if (!a) {
            return [];
        }
        const gaps = new Map(a.fiveStarList.map(x => [x.id, x.count]));
        return (pools[id] ?? []).flatMap(x => {
            if (!first || x.time < first) {
                first = x.time;
            }
            if (x.time > last) {
                last = x.time;
            }
            const item = { ...x, channel: ZZZ_GACHA_TYPES[id], icon: '', gap: gaps.get(x.id) ?? 0, grade: ['B', 'A', 'S'][x.rankType - 2] };
            return showAll || item.gap ? [item] : [];
        });
    })
        .sort((x, y) => y.time.localeCompare(x.time) || (BigInt(x.id) > BigInt(y.id) ? -1 : 1));
    const limit = showAll || pool ? 12 : 6;
    const pages = Math.max(1, Math.ceil(entries.length / limit));
    const page = Math.min(pages, Math.max(1, Number(text.match(/第(\d+)页$/)?.[1]) || 1));
    return {
        uid,
        notice,
        period: first.slice(0, 10) + ' 至 ' + last.slice(0, 10),
        channels,
        page,
        pages,
        showAll,
        pool,
        items: entries.slice((page - 1) * limit, page * limit),
        count: summary.totalCount,
        s: summary.totalFive,
        a: summary.totalFour
    };
}

export { frequency, frequencyReport, order };
