import { tables } from './damageTables.js';
import data from '../../assets/sr/healingCones.json.js';

const rates = data;
function hasHealingCone(a) {
    return (!!a.weapon &&
        Object.hasOwn(rates, a.weapon.name) &&
        (a.weapon.name === '献给明日的色彩' ? a.id === 1503 : a.weapon.name === '故事的下一页' ? a.id === 1409 : a.id !== 1409 && a.id !== 1503));
}
function attacksWithUltimate(a) {
    return !!tables[a.id]?.skills.some(s => s.slot === 'q' && !s.dot && s.rates[(a.talent?.q ?? 0) - 1]);
}
function healingCone(a, targetHp, recorded) {
    const w = a.weapon;
    if (!w || !hasHealingCone(a)) {
        return '当前光锥没有可单独模拟的治疗效果。';
    }
    const { name, affix } = w;
    if (!Number.isInteger(affix) || affix < 1 || affix > 5) {
        return '光锥叠影等级无效，请更新面板。';
    }
    const values = rates[name];
    const percent = values.rates[affix - 1];
    const target = name === '惊魂夜' || name === '暖夜不会漫长';
    if (targetHp !== undefined && (!target || !Number.isSafeInteger(targetHp) || targetHp < 1 || targetHp > 999999)) {
        return '仅惊魂夜、暖夜不会漫长可指定目标生命上限，范围为 1 至 999999。';
    }
    if (recorded !== undefined && (name !== '时节不居' || !Number.isSafeInteger(recorded) || recorded < 1 || recorded > 999999 || targetHp !== undefined)) {
        return '仅时节不居可输入记录治疗量，范围为 1 至 999999。';
    }
    const secondary = values.secondary?.[affix - 1] ?? 0;
    const effects = [];
    const add = (label, n, unit = ' 点') => effects.push({ label, value: '+' + Number(n.toFixed(3)) + unit });
    let vulnerable = 0, damageBonus = 0;
    const c = a.combat;
    let label = '', slots = '', bonus = percent / 100;
    const extra = [];
    switch (name) {
        case '献给明日的色彩': {
            const def = c?.def;
            if (!def || !Number.isFinite(def) || def < 0) {
                return '请更新真珠的防御力。';
            }
            label = '对全队施放欢愉技，按防御力 ' + percent + '% 单列回复，不计入战技。';
            extra.push({ title: '欢愉技 · 每人', hp: def, raw: def * bonus });
            add('固定回能', 10);
            break;
        }
        case '故事的下一页':
            label = '小伊卡攻击后 1 回合，常驻生命上限沿用面板';
            slots = 'eqt';
            break;
        case '嘉果':
            label = '战斗开始时立即触发一次';
            add('全队每人回能', percent);
            break;
        case '蕃息':
            label = '普攻后只影响自身下一次行动';
            add('行动提前', percent, '%');
            break;
        case '同一种心情':
            label = '施放战技时全队回能，常驻治疗沿用面板';
            add('全队每人回能', percent);
            break;
        case '等价交换':
            label = '自身回合开始时，随机选择能量低于 50% 的其他队友';
            add('符合条件的单个队友回能', percent);
            break;
        case '梦的蒙太奇':
            label = '攻击处于弱点击破状态的目标，每回合至多两次';
            add('自身单次回能', percent);
            add('每回合最多', percent * 2);
            break;
        case '直到明天的明天':
            label = '按各自当前生命比例判断，常驻治疗沿用面板';
            damageBonus = percent / 100;
            add('生命不低于 50% 时增伤', percent, '%');
            break;
        case '棺的回响':
            label = '每次攻击按不同目标计数，最多 3 名。终结技后全队加速 1 回合';
            add('每命中 1 名敌人回能', percent);
            add('单次攻击最多回能', percent * 3);
            add('全队速度', secondary);
            break;
        case '时节不居':
            label = '按已记录治疗量的 ' + percent + '% 折算，随机单个目标，每回合至多一次';
            if (recorded) {
                effects.push({ label: '记录治疗 ' + recorded, value: '附加伤害 ' + Math.round((recorded * percent) / 100) });
            }
            break;
        case '唯有香如故': {
            const be = c?.break_dmg;
            if (!attacksWithUltimate(a)) {
                label = '未确认可攻击敌人的终结技，本次不计忘忧易伤';
                break;
            }
            const known = be !== undefined && Number.isFinite(be) && be >= 0;
            vulnerable = (percent + (known && be >= 1.5 ? secondary : 0)) / 100;
            label =
                '终结技命中后持续 2 回合。' +
                    (known ? '击破特攻 ' + Number((be * 100).toFixed(2)) + '%，' + (be >= 1.5 ? '已达 150%' : '未达 150%') : '击破特攻未知，仅计基础易伤');
            add('忘忧 · 目标易伤', vulnerable * 100, '%');
            break;
        }
        case '物穰':
            slots = 'eq';
            label = '仅战技与终结技的即时治疗';
            break;
        case '一场术后对话':
            slots = 'q';
            label = '仅终结技的即时治疗';
            break;
        case '嘿，我在这儿':
            slots = 'eqt';
            label = '假定战技触发后的两回合内';
            break;
        case '此时恰好': {
            const res = c?.effect_res;
            if (res === undefined || !Number.isFinite(res) || res < 0) {
                return '缺少面板效果抵抗，无法计算此时恰好。';
            }
            const limit = secondary;
            bonus = Math.min(res * percent, limit) / 100;
            label = '效果抵抗 ' + Number((res * 100).toFixed(2)) + '% × ' + percent + '%，上限 ' + limit + '%';
            slots = 'eqt';
            break;
        }
        case '何物为真': {
            const hp = c?.hp;
            if (!hp || !Number.isFinite(hp) || hp < 0) {
                return '缺少生命上限，无法计算普攻自疗。';
            }
            label = '施放普攻后 · 自身生命上限的 ' + percent + '% + 800';
            extra.push({ title: '普攻后自疗', hp, raw: hp * bonus + 800 });
            break;
        }
        case '惊魂夜':
        case '暖夜不会漫长': {
            if (name === '惊魂夜') {
                add('受治疗目标攻击力 · 每层', secondary, '%');
                add('持续 2 回合 · 5 层上限', secondary * 5, '%');
            }
            label = (name === '惊魂夜' ? '我方施放终结技后 · 最低生命比例目标' : '普攻或战技后 · 每人') + '生命上限的 ' + percent + '%';
            for (const hp of targetHp ? [targetHp] : [4000, 6000, 8000]) {
                extra.push({ title: targetHp ? '指定目标' : '示例目标', hp, raw: hp * bonus });
            }
        }
    }
    if (!label) {
        return '暂未收录该光锥的触发条件。';
    }
    return { name, affix, target, label, slots, effects, vulnerable, damageBonus, record: name === '时节不居' ? percent : 0, bonus: slots ? bonus : 0, extra };
}

export { attacksWithUltimate, hasHealingCone, healingCone };
