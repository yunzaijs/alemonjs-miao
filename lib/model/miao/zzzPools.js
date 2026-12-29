import { key, agentName } from './zzzNames.js';
import { cached } from './wiki.js';

const date = (value) => value.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
const clean = (value) => value.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
function parsePools(text) {
    const rows = [];
    const seen = new Set();
    let version = '';
    for (const line of text.split(/\r?\n/)) {
        if (line.startsWith('## ')) {
            version = line.match(/^## (\d+\.\d+) 版/)?.[1] ?? '';
        }
        if (!version || !line.startsWith('|')) {
            continue;
        }
        const parts = line.split('|');
        if (parts.length !== 7) {
            continue;
        }
        const [, title, target, lower, from, to] = parts;
        const kind = target.includes('/agents/') ? '代理人' : target.includes('/w-engines') ? '音擎' : '';
        if (!kind) {
            continue;
        }
        const start = date(from), end = date(to);
        for (const name of clean(target)
            .split('、')
            .map(x => x.trim())) {
            const id = kind + name;
            const key = [version, title, id, start].join('|');
            if (!name || seen.has(key)) {
                continue;
            }
            seen.add(key);
            rows.push({ name, kind, title: clean(title), version, phase: '', lower: clean(lower), start, end });
        }
    }
    for (const version of new Set(rows.map(r => r.version))) {
        const group = rows.filter(r => r.version === version);
        const dates = [...new Set(group.map(r => r.start).filter(Boolean))].sort();
        if (dates.length === 2) {
            for (const r of group) {
                if (r.start) {
                    r.phase = r.start === dates[0] ? '上半' : '下半';
                }
            }
        }
    }
    return { rows, checked: date(text.match(/最后查证:.*/)?.[0] ?? '') };
}
function loadPools() {
    return cached('zzz-wiki-banners-v1', 86400000, async () => {
        const res = await fetch('https://yuanaruru.com/zzz-wiki/zh-cn/banners.md', { signal: AbortSignal.timeout(10000) });
        if (!res.ok) {
            throw Error('调频档案不可用');
        }
        const data = parsePools(await res.text());
        if (!data.checked || data.rows.length < 147) {
            throw Error('调频档案不完整');
        }
        return data;
    });
}
const day = 86400000;
function poolPage(data, query, stats, requested = 1, now = Date.now()) {
    const ver = query.match(/^[vV]?(\d+\.\d+)(上半|下半|上下半)?$/);
    const category = stats && query ? /^(S级?|A级?|五星|四星|5星|4星)?(角色|代理人|音擎|武器)?$/i.exec(query) : null;
    const grade = /^[aA四4]/.test(category?.[1] ?? '') ? 'A' : 'S';
    const kind = /武器|音擎/.test(category?.[2] ?? '') ? '音擎' : '代理人';
    const today = new Date(now + 8 * 3600000).toISOString().slice(0, 10);
    const entries = [];
    const seen = new Set();
    const counts = new Map();
    for (const r of [...data.rows].sort((a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end))) {
        if (r.start > today || (stats && !r.start)) {
            continue;
        }
        const add = (name, rank) => {
            const id = rank + r.kind + key(name);
            const unique = [id, r.version, r.start || r.title].join('|');
            if (seen.has(unique)) {
                return;
            }
            seen.add(unique);
            const count = (counts.get(id) ?? 0) + 1;
            counts.set(id, count);
            const wait = r.end ? (Date.parse(today) - Date.parse(r.end)) / day : null;
            entries.push({ ...r, name, count, grade: rank, wait, lower: rank === 'A' ? (r.lower.startsWith('默认') ? '默认 A 级' : '同期 A 级') : r.lower });
        };
        add(r.name, 'S');
        for (const name of r.lower
            .replace(/^默认\s*[:：]\s*/, '')
            .split('、')
            .map(x => x.trim())) {
            if (name && !/^(?:[-—–]+|绳匠自选|自选|无)$/.test(name)) {
                add(name, 'A');
            }
        }
    }
    const matches = entries.filter(r => {
        if (ver) {
            return r.grade === 'S' && r.version === ver[1] && (!ver[2] || ver[2] === '上下半' || r.phase === ver[2]);
        }
        if (category) {
            return r.grade === grade && r.kind === kind;
        }
        if (!query) {
            return r.grade === 'S';
        }
        return key(r.name) === key(query) || (r.kind === '代理人' && agentName(r.name) === agentName(query)) || (r.grade === 'S' && key(r.title) === key(query));
    });
    const last = new Map(matches.map(r => [r.grade + r.kind + key(r.name), r]));
    const ranking = !!category;
    const summary = stats && !query;
    const results = ranking
        ? [...last.values()].sort((a, b) => (b.wait ?? -Infinity) - (a.wait ?? -Infinity) || b.count - a.count)
        : summary
            ? [...last.values()].filter(r => r.count > 1).sort((a, b) => b.count - a.count || b.start.localeCompare(a.start))
            : matches.reverse();
    const pages = Math.max(1, Math.ceil(results.length / 7));
    const page = Math.min(pages, Math.max(1, requested));
    return {
        stats: summary,
        ranking,
        grade,
        kind,
        today,
        query: ranking ? grade + ' 级' + kind : query,
        page,
        pages,
        checked: data.checked,
        version: data.rows.at(-1)?.version,
        total: results.length,
        agents: results.filter(r => r.kind === '代理人').length,
        ended: results.filter(r => r.wait !== null && r.wait > 0).length,
        active: results.filter(r => r.wait !== null && r.wait <= 0).length,
        rows: results.slice((page - 1) * 7, page * 7)
    };
}
const waitText = (r) => (r.wait === null ? '结束日待补' : r.wait <= 0 ? '档案开放期' : r.wait + ' 天');

export { loadPools, parsePools, poolPage, waitText };
