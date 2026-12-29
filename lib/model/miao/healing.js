import { healingBreak } from './weakness.js';
import { tables } from './damageTables.js';
import { srTableName } from './srNames.js';

function healing(a, enhanced = !!a.enhanced, cone, soul = 0, effectiveBreak) {
    const table = enhanced ? tables[a.id]?.enhanced : tables[a.id];
    if (!table?.heals || (a.name && srTableName(a.name) !== table.character)) {
        return;
    }
    const c = a.combat;
    if (!c) {
        return;
    }
    const valid = (n) => Number.isFinite(n) && n > 0;
    const notes = [];
    let bonus = c.heal_rate ?? 0, attack = c.atk;
    const base = table.heals[0].stat ?? 'hp';
    if (!Number.isFinite(bonus) || bonus < 0) {
        return;
    }
    if (a.healingTrace && (a.id === 1301 || a.id === 1222)) {
        const be = effectiveBreak ?? (c.break_dmg >= 0 ? c.break_dmg + healingBreak(a, soul) : NaN);
        if (!Number.isFinite(be) || be < 0) {
            notes.push('缺少击破特攻，未计行迹转化。');
        }
        else if (a.id === 1301) {
            const extra = Math.min(be * 0.5, 0.75);
            bonus += extra;
            notes.push('崭新配方 · 治疗量 +' + Number((extra * 100).toFixed(2)) + '%。');
        }
        else {
            const extra = Math.min(be * 0.1, 0.2);
            bonus += extra;
            const gain = valid(c.atkBase) ? c.atkBase * Math.min(be * 0.25, 0.5) : 0;
            attack += gain;
            notes.push('朱燎 · 治疗量 +' +
                Number((extra * 100).toFixed(2)) +
                '%，' +
                (valid(c.atkBase) ? '攻击力 +' + Math.round(gain) + '。' : '缺少基础攻击，未计攻击转化。'));
        }
    }
    if (a.id === 1409) {
        notes.push('按施放前生命上限计算。队友列包含风堇本人，小伊卡单列，不含雨过天晴的后续生命上限增益。');
    }
    const low = table.lowHeal?.[(a.passiveLevel ?? 0) - 1];
    const heal = (raw, slot, stat, delayed = false) => {
        const applies = !!slot && cone?.slots.includes(slot) && (!delayed || cone.slots === 'eqt') && stat !== 'max';
        const gain = applies && cone ? cone.bonus : 0;
        const normal = stat === 'max' ? 1 : 1 + bonus;
        return {
            value: Math.round(raw * (normal + gain)),
            before: gain ? Math.round(raw * normal) : undefined,
            low: low ? Math.round(raw * (normal + gain + low)) : undefined
        };
    };
    const heals = table.heals.flatMap(h => {
        const lv = h.slot === 't' ? a.passiveLevel : a.talent?.[h.slot];
        const stat = h.stat ?? 'hp';
        const attr = stat === 'def' ? c.def : stat === 'atk' ? attack : stat === 'fixed' ? 0 : c.hp;
        if (!lv || !h.fixed[lv - 1] || (stat !== 'fixed' && !valid(attr))) {
            return [];
        }
        const fixed = h.fixed[lv - 1], ratio = h.rates[lv - 1] ?? 0;
        const raw = (attr * ratio) / 100 + fixed;
        const formula = stat === 'fixed' ? '固定 ' + fixed : (stat === 'def' ? '防御 ' : stat === 'atk' ? '攻击 ' : '生命 ') + ratio + '% + ' + fixed;
        return [{ title: h.title, lv, ratio, fixed, formula, stat, ...heal(raw, h.slot, stat, h.delayed) }];
    });
    if (heals.length < table.heals.length) {
        notes.push('部分技能等级或属性缺失，仅展示可计算的项目。');
    }
    if (a.id === 1203 && a.healingTrace && valid(attack)) {
        heals.push({
            title: '结界 · 其余队友',
            lv: 0,
            ratio: 7,
            fixed: 93,
            formula: '攻击 7% + 93',
            stat: 'atk',
            ...heal(attack * 0.07 + 93, 't', 'atk')
        });
    }
    if (a.id === 1105) {
        notes.push('战技持续治疗按每回合列出，基础持续 2 回合。' + (low ? '低血列按目标生命不高于 30% 计算。' : ''));
    }
    if (a.id === 1211) {
        notes.push('战技只列首个目标，后续两次随机治疗会递减。生息按单次受击计算。');
    }
    if (a.id === 1110) {
        notes.push('持有求生反应时，额外回复与每回合持续治疗同时生效。生命上限提升不受治疗加成影响。');
    }
    if (a.id === 1301) {
        if (soul >= 6) {
            notes.push('六魂 · 击破特攻 +20%，崭新配方最多提供 75% 治疗加成。');
        }
        notes.push('酩酊按攻击者触发一次计算。');
    }
    if (a.id === 1222) {
        if (soul >= 1) {
            notes.push('星魂 ' + soul + ' · ' + (soul < 2 ? '一魂不改变治疗量。' : healingBreak(a, soul) ? '终结技后 3 回合，击破特攻 +40%。' : '缺少终结技等级，未计二魂。'));
        }
        if (soul >= 4 && valid(attack)) {
            heals.push({ title: '四魂 · 最低生命目标', lv: 0, ratio: 40, fixed: 0, formula: '攻击 40%', stat: 'atk', ...heal(attack * 0.4, 't', 'atk') });
        }
        notes.push('浮元按每次行动计算，未累加多次行动。');
    }
    const extra = cone?.extra.map(x => ({ ...x, ...heal(x.raw, '', 'fixed') })) ?? [];
    if (cone?.bonus && !heals.some(x => x.before !== undefined)) {
        notes.push('当前技能没有符合光锥条件的直接治疗，数值保持不变。');
    }
    const records = cone?.record ? heals.filter(x => x.stat !== 'max' && x.value > 0 && x.value <= 999999) : [];
    let effects = cone?.effects ?? [];
    if (cone?.record && !effects.length) {
        const percent = cone.record;
        effects = records.map(x => ({ label: x.title + ' · ' + x.value, value: '附加伤害 ' + Math.round((x.value * percent) / 100) }));
        notes.push('按各技能单次常规治疗独立折算，不累计多个目标、持续回合或生命上限提升。');
    }
    return { soul, heals, notes, bonus, attack, base, defense: c.def, hp: c.hp, enhanced, low, cone, extra, effects, records };
}

export { healing };
