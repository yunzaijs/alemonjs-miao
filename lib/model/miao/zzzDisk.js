import { assignments, columns, presets, overrides, elements, subValues, mains } from './zzzWeights.js';

const grades = ['C', 'B', 'A', 'S', 'SS', 'SSS', 'ACE', 'MAX'];
function grade(score, total = false) {
    const steps = total ? [80, 120, 160, 180, 200, 220, 280] : [12, 20, 28, 32, 36, 40, 48];
    return !total && score <= 12 ? 'C' : grades[steps.filter(x => score >= x).length];
}
function rule(p) {
    const id = Number(p.id);
    const candidates = Object.keys(assignments)
        .find(k => assignments[k].includes(id))
        ?.split('|');
    if (!candidates) {
        return null;
    }
    const find = (key) => p.properties.find(x => x.name === key);
    const value = (key) => parseFloat(find(key)?.value.replace(/,/g, '') ?? '');
    const cv = value('暴击率') * 2 + value('暴击伤害'), ap = value('异常精通'), am = value('异常掌控');
    const conditions = {
        辅助·双爆: cv >= 150 && ap < 200,
        辅助·攻击: cv >= 150,
        辅助·异常: cv < 200 && ap >= 200,
        主C·双爆: value('攻击力') > 2400 && cv >= 220 && am < 150 && ap < 200,
        主C·异常: cv < 200 && value('攻击力') >= 2400 && ((am >= 180 && ap >= 200) || (am >= 120 && ap >= 300) || (am >= 150 && ap >= 250))
    };
    let key = candidates.find(k => conditions[k]) ?? candidates[0];
    const direct = (id === 1121 || (id === 1401 && ap < 300)) && cv >= 200;
    if (direct) {
        key = '主C·双爆';
    }
    const weight = Object.fromEntries(columns.map((x, i) => [x, presets[key]?.[i] ?? 0]));
    Object.assign(weight, overrides[id]);
    if (direct && id === 1121) {
        weight[13102] = 0.5;
    }
    if (direct && id === 1401) {
        weight[31203] = 0.5;
    }
    if (id === 1331 && Number(p.rank) >= 4) {
        weight[21103] = 0.25;
    }
    const damage = Object.keys(elements).find(k => elements[Number(k)].includes(id));
    if (damage) {
        weight[Number(damage)] = weight[0];
    }
    const missing = [];
    for (const [i, title] of ['生命值', '攻击力', '防御力'].entries()) {
        const ratio = 11102 + i * 1000;
        if (!weight[ratio]) {
            continue;
        }
        const base = Number(find(title)?.base?.replace(/,/g, ''));
        if (!(base > 0)) {
            missing.push(ratio + 1);
            continue;
        }
        weight[ratio + 1] = Number(((subValues[ratio + 1] * 100 * weight[ratio]) / (base * subValues[ratio])).toFixed(2));
    }
    return { key, weight, missing };
}
function evaluate(d, r) {
    const level = Number(d.level), slot = Number(d.slot), main = Number(d.main[0]?.id);
    const rarity = { S: 4, A: 3, B: 2 }[d.rarity ?? ''] ?? Number(d.rarity);
    if (![2, 3, 4].includes(rarity) ||
        !d.level ||
        !Number.isInteger(level) ||
        level < 0 ||
        level > rarity * 3 + 3 ||
        !mains[slot]?.includes(main) ||
        d.main.length !== 1 ||
        !d.subs.length ||
        d.subs.length > 4) {
        return null;
    }
    const { weight, missing } = r;
    if (missing.some(i => i !== main)) {
        return null;
    }
    const sub = Object.keys(subValues)
        .map(Number)
        .filter(i => i !== main && weight[i] > 0)
        .sort((a, b) => weight[b] - weight[a])
        .slice(0, 4);
    if (!sub.length) {
        return null;
    }
    const max = 5 * weight[sub[0]] + sub.reduce((n, i) => n + weight[i], 0);
    const used = new Set([main]);
    let count = 0, rolls = 0;
    const detail = [];
    for (const x of d.subs) {
        const id = Number(x.id);
        if (used.has(id) || !subValues[id] || !/^\d+(\.\d+)?%?$/.test(x.value)) {
            return null;
        }
        used.add(id);
        const raw = parseFloat(x.value) / subValues[id];
        const n = x.rolls ?? Math.round(raw);
        if (!Number.isInteger(n) || n < 1 || n > 1 + Math.floor(level / 3) || (!(x.rolls && rarity < 4) && Math.abs(raw - n) > 0.025)) {
            return null;
        }
        const w = weight[id] ?? 0;
        rolls += n;
        count += w * n;
        detail.push({ name: x.name, value: x.value, n, w });
    }
    if (rolls > 4 + Math.floor(level / 3)) {
        return null;
    }
    const best = Math.max(...mains[slot].map(x => weight[x] ?? 0));
    const primary = best ? (12 * (weight[main] ?? 0)) / best : 12;
    const rawScore = slot <= 3 ? Math.max(12, (55 * count) / max) : primary + (43 * count) / max;
    const score = (rawScore * (0.25 + level * 0.05) * (rarity - 1)) / 3;
    return { detail, count, score, grade: grade(score) };
}
function diskReport(panel) {
    const r = rule(panel);
    const rows = Array.from({ length: 6 }, (_, i) => {
        const matching = panel.disks.filter(x => Number(x.slot) === i + 1);
        const disk = matching.length === 1 ? matching[0] : undefined;
        return { slot: i + 1, disk, score: r && disk ? evaluate(disk, r) : null };
    });
    const valid = rows.filter(x => x.score).length;
    const sum = rows.reduce((n, x) => n + (x.score?.score ?? 0), 0);
    return { key: r?.key ?? '暂无角色权重', rows, valid, sum, grade: valid === 6 ? grade(sum, true) : '—' };
}

export { diskReport };
