import levelData from '../../assets/sr/traceLevels.json.js';
import items from '../../assets/sr/items/index.js';
import { rawSrCharacter } from './srData.js';
import { loadGsCharacter } from './gsData.js';
import { growthExp } from './growthExp.js';

const sum = (table, a, b) => table.slice(a - 1, b - 1).reduce((x, y) => x + y, 0);
const gsCaps = [20, 40, 50, 60, 70, 80];
const talentPhase = [0, 2, 3, 3, 4, 4, 5, 5, 6, 6];
function traceNodes(raw) {
    const nodes = new Map();
    for (const node of Object.values(raw?.skill_tree ?? {})) {
        if (!nodes.has(node.anchor)) {
            nodes.set(node.anchor, node);
        }
    }
    const compressed = levelData.roles[String(raw?.id)];
    if (!nodes.size && compressed) {
        for (const [anchor, ids] of Object.entries(compressed)) {
            nodes.set(anchor, { anchor, levels: ids.map(i => levelData.levels[i]) });
        }
    }
    return nodes;
}
function growth(game, name, args, ascension = false) {
    const sr = game === 'sr';
    const max = sr ? [80, 80, 6, 10, 10, 10] : [90, 90, 10, 10, 10];
    const labels = sr ? ['角色', '光锥', '普攻', '战技', '终结技', '天赋'] : ['角色', '武器', '普攻', '战技', '爆发'];
    const raw = sr ? rawSrCharacter(name) : null;
    const tree = traceNodes(raw);
    const nodes = Array.from({ length: 4 }, (_, i) => tree.get('Point0' + (i + 1))?.levels ?? []);
    const fields = Math.max(...args.split(/[到至]/).map(s => s.trim().split(/[\s,，]+/).length));
    const extra = raw?.path === '记忆'
        ? [
            ['Point19', '忆灵技'],
            ['Point20', '忆灵天赋']
        ]
        : raw?.path === '欢愉'
            ? [['Point22', '欢愉技']]
            : [];
    const extraLabels = extra.map(([, label]) => label);
    if (!ascension && tree.size && (fields <= 2 || fields > 6)) {
        for (const [key, label] of extra) {
            const levels = tree.get(key)?.levels;
            if (!levels || levels.length !== (key === 'Point22' ? 10 : 6)) {
                return '缺少' + label + '逐级数据，暂时无法估算。';
            }
            nodes.push(levels);
            max.push(levels.length);
            labels.push(label);
        }
    }
    const missingTraces = sr && nodes.every(n => n.length === 0);
    const promotionOnly = sr && raw?.materials?.length === 6 && (ascension || missingTraces);
    if (promotionOnly) {
        nodes.length = 0;
        max.length = 2;
        labels.length = 2;
    }
    else if (sr && (!raw?.materials || nodes.some((n, i) => n.length !== max[i + 2]))) {
        return '该角色缺少标准四项行迹数据，暂时无法估算。';
    }
    const caps = sr ? [20, 30, 40, 50, 60, 70] : gsCaps;
    const required = (i, l) => (sr ? nodes[i - 2][l - 1].promotion : talentPhase[l - 1]);
    const parts = args.trim().split(/[到至]/);
    if (parts.length > 2 || (parts.length === 2 && parts.some(p => !p.trim()))) {
        return '请用一个「到」分隔当前等级和目标等级。';
    }
    function parse(s, start) {
        if (s.includes('+') && !/^\s*\d+\+(?:[\s,，][^+]*|$)$/.test(s)) {
            return '请仅在角色突破临界等级后标注一次 +，用空格分隔等级。';
        }
        const promoted = /^\s*\d+\+/.test(s);
        if (promoted && !caps.includes(Number.parseInt(s))) {
            return '仅突破临界等级可标注 +。';
        }
        const vals = s.replace(/^(\s*\d+)\+/, '$1').trim()
            ? s
                .replace(/^(\s*\d+)\+/, '$1')
                .trim()
                .split(/[\s,，]+/)
                .map(Number)
            : [];
        if (ascension && sr && vals.length > 2) {
            return '晋阶预算只填角色与光锥等级。技能费用请查 /星铁' + name + '养成。';
        }
        if (promotionOnly && vals.length > 2) {
            return '缺少逐级行迹费用，请只填角色与光锥等级。总量可查 /星铁' + name + '养成材料。';
        }
        if (vals.length > max.length) {
            return '等级参数过多，请按示例顺序填写。';
        }
        const stageRange = sr && fields <= 2 && parts.length === 2;
        const levels = max.map((limit, i) => vals[i] ?? (start && !(stageRange && i >= 2) ? 1 : limit));
        let phase = caps.filter(x => levels[0] > x).length + Number(promoted);
        for (let i = 0; i < levels.length; i++) {
            const l = levels[i];
            if (!Number.isInteger(l) || l < 1 || l > max[i]) {
                return labels[i] + '等级应为 1～' + max[i];
            }
            if (i < 2) {
                continue;
            }
            if (vals[i] === undefined) {
                while (levels[i] > 1 && required(i, levels[i]) > phase) {
                    levels[i]--;
                }
            }
            const need = required(i, levels[i]);
            if (need && levels[0] < caps[need - 1]) {
                return labels[i] + '等级需要角色至少达到 ' + caps[need - 1] + ' 级并突破。';
            }
            phase = Math.max(phase, need);
        }
        return { levels, phase };
    }
    const a = parse(parts.length === 2 ? parts[0] : '', true), b = parse(parts.at(-1) ?? '', false);
    if (typeof a === 'string') {
        return a;
    }
    if (typeof b === 'string') {
        return b;
    }
    const from = a.levels, to = b.levels;
    if (a.phase > b.phase || from.some((x, i) => x > to[i])) {
        return '目标等级不能低于当前等级。';
    }
    const exp = sum(growthExp[game].role, from[0], to[0]);
    const gear = growthExp[game].gear.map(t => sum(t, from[1], to[1]));
    const rows = [];
    function add(label, ...counts) {
        if (counts.some(Boolean)) {
            rows.push({ name: label, counts, series: counts.length > 1 });
        }
    }
    let money = 0;
    const materialCounts = {};
    if (sr) {
        const totals = new Map();
        function collect(costs) {
            for (const c of costs) {
                totals.set(c.id, (totals.get(c.id) ?? 0) + c.num);
            }
        }
        for (let i = a.phase; i < b.phase; i++) {
            if (!raw.materials[i]?.length) {
                return '角色晋阶数据缺失。';
            }
            collect(raw.materials[i]);
        }
        nodes.forEach((node, i) => node.slice(from[i + 2], to[i + 2]).forEach(n => collect(n.materials)));
        for (const [id, count] of totals) {
            if (id === '2') {
                money = count;
                continue;
            }
            const item = items[id];
            if (!item?.name) {
                return '行迹材料数据缺失。';
            }
            materialCounts[id] = count;
            add(item.name, count);
        }
    }
    else {
        const m = loadGsCharacter(name)?.materials;
        if (!m || Object.values(m).some(x => !x) || ['空', '荧', '旅行者'].includes(name)) {
            return '缺少标准突破或天赋数据，暂时无法估算。';
        }
        const gems = [0, 0, 0, 0], drops = [0, 0, 0], books = [0, 0, 0];
        let boss = 0, special = 0, weekly = 0, crown = 0;
        for (let i = a.phase; i < b.phase; i++) {
            gems[[0, 1, 1, 2, 2, 3][i]] += [1, 3, 6, 3, 6, 6][i];
            drops[Math.floor(i / 2)] += [3, 15, 12, 18, 12, 24][i];
            boss += [0, 2, 4, 8, 12, 20][i];
            special += [3, 10, 20, 30, 45, 60][i];
            money += [20, 40, 60, 80, 100, 120][i] * 1000;
        }
        for (let k = 2; k < 5; k++) {
            for (let i = from[k] - 1; i < to[k] - 1; i++) {
                const tier = i === 0 ? 0 : i < 5 ? 1 : 2;
                books[tier] += [3, 2, 4, 6, 9, 4, 6, 12, 16][i];
                drops[tier] += [6, 3, 4, 6, 9, 4, 6, 9, 12][i];
                weekly += [0, 0, 0, 0, 0, 1, 1, 2, 2][i];
                if (i === 8) {
                    crown++;
                }
                money += [12500, 17500, 25000, 30000, 37500, 120000, 260000, 450000, 700000][i];
            }
        }
        add(m.specialty, special);
        add(m.boss, boss);
        add(m.gem, ...gems);
        add(m.normal, ...drops);
        add(m.talent, ...books);
        add(m.weekly, weekly);
        add('智识之冕', crown);
    }
    return {
        game,
        name,
        labels,
        promotionOnly,
        missingTraces,
        extraLabels: promotionOnly ? [] : extraLabels,
        stageRange: sr && !promotionOnly && fields <= 2 && parts.length === 2,
        traceScope: promotionOnly ? '未计行迹费用' : labels.length > 6 ? '含' + extraLabels.join('、') : '仅含四项主行迹',
        from,
        to,
        exp,
        books: Math.ceil(exp / 20000),
        totalMora: money + Math.ceil(exp / 5),
        money,
        rows,
        materialCounts,
        gear,
        promoted: [a, b].map(x => caps[x.phase - 1] === x.levels[0])
    };
}

export { growth, gsCaps, talentPhase, traceNodes };
