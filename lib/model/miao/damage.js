import { srTableName } from './srNames.js';
import { coneScenario } from './coneBattle.js';
import { sources } from './dotSources.js';
import { hasTeamAmp, statusAmp, teamDots } from './dotTeam.js';
import { tables } from './damageTables.js';

const defaultEnemy = 90;
const hasDamageTable = (id) => !!tables[id]?.skills.length;
function stances(id, cons = 0) {
    if (id === 1005) {
        return ['队伍易伤'];
    }
    if (id === 1218) {
        return [...Array.from({ length: cons === 6 ? 9 : 5 }, (_, i) => '烬煨' + (i + 1) + '层'), '满层结界'];
    }
    if (id === 1108 || id === 1111) {
        return ['终结技后'];
    }
    if (id === 1210) {
        return Array.from({ length: cons === 6 ? 4 : 3 }, (_, i) => '吞火' + (i + 1) + '层');
    }
    if (id === 1102) {
        return ['再现', '再现加速'];
    }
    if (id === 10000046) {
        return ['开E', '低血', '蒸发', '融化', '低血蒸发', '低血融化'];
    }
    const skills = tables[id]?.skills ?? [];
    if (skills.some(s => s.bonus === 'pyroDmg')) {
        return ['蒸发', '融化'];
    }
    return skills.some(s => s.bonus === 'cryoDmg') ? ['融化'] : [];
}
function weaponBonus(weapon) {
    const affix = weapon?.affix ?? 0;
    const result = { a: 0, e: 0, q: 0, normal: 0, charged: 0, qCrit: 0, description: '' };
    if (!weapon || !Number.isInteger(affix) || affix < 1 || affix > 5) {
        return result;
    }
    const prefix = weapon.name + '精炼 ' + affix + ' · ';
    if (weapon.name === '「渔获」') {
        const gain = 12 + 4 * affix;
        const crit = 4.5 + 1.5 * affix;
        result.q = gain / 100;
        result.qCrit = crit / 100;
        result.description = prefix + '元素爆发增伤 +' + gain + '%，暴击率 +' + crit + '%';
    }
    else if (weapon.name === '黑剑') {
        const gain = 15 + 5 * affix;
        result.a = gain / 100;
        result.description = prefix + '普攻和重击增伤 +' + gain + '%';
    }
    else if (weapon.name === '白缨枪' || weapon.name === '弓藏') {
        const gain = (weapon.name === '弓藏' ? 10 : 6) * (3 + affix);
        result.normal = gain / 100;
        result.charged = weapon.name === '弓藏' ? -0.1 : 0;
        result.description = prefix + '普通攻击增伤 +' + gain + '%' + (result.charged ? '，重击伤害 -10%' : '');
    }
    else if (weapon.name === '天空之傲') {
        const gain = 6 + 2 * affix;
        result.a = result.e = result.q = gain / 100;
        result.description = prefix + '伤害提升 +' + gain + '%';
    }
    else if (weapon.name === '阿莫斯之弓') {
        const gain = 9 + 3 * affix;
        result.a = gain / 100;
        result.description = prefix + '普攻和重击增伤 +' + gain + '%（不计飞行时间）';
    }
    else if (weapon.name === '绝弦' || weapon.name === '冬极白星') {
        const gain = (weapon.name === '绝弦' ? 6 : 3) * (3 + affix);
        result.e = result.q = gain / 100;
        result.description = prefix + '战技和元素爆发增伤 +' + gain + '%';
    }
    return result;
}
function damage(game, avatar, stance = '', team = '', teammates = [], enemy = defaultEnemy) {
    const rail = game === 'sr';
    const coneMode = stance.endsWith('光锥');
    if (coneMode && !rail) {
        return '光锥伤害仅支持星铁角色。';
    }
    const hasDotName = sources.some(s => team.includes(s.name));
    const dotTeam = rail && avatar.id === 1005 && hasDotName;
    if (hasDotName && !dotTeam) {
        return '持续伤害队友仅支持卡芙卡的伤害模拟。';
    }
    if (team && !dotTeam && (rail || !/^(?:钟离)?(?:夜兰)?(?:万叶(?:\d{1,4}精通)?)?$/.test(team))) {
        return '队友增益仅支持原神，请按钟离、夜兰、万叶的顺序指定。';
    }
    const table = tables[avatar.id];
    if (table && (rail !== !!table.character || (rail && avatar.name && srTableName(avatar.name) !== srTableName(table.character ?? '')))) {
        return '角色名称或游戏与编号不匹配，请刷新公开面板。';
    }
    const input = avatar.combat;
    if (!input || !Number.isFinite(avatar.level) || avatar.level <= 0) {
        return '缺少战斗属性，请更新公开面板。';
    }
    let atk = input.atk;
    const crit = input[rail ? 'crit_rate' : 'cpct'];
    const cd = input[rail ? 'crit_dmg' : 'cdmg'];
    if (!Number.isFinite(atk) || atk <= 0 || !Number.isFinite(crit) || !Number.isFinite(cd) || cd < 0) {
        return '面板攻击力或双暴数据不完整。';
    }
    const state = coneMode ? stance.slice(0, -2) : stance;
    let coneSpeed = input.spd;
    let rate = Math.min(1, Math.max(0, crit));
    const level = rail ? 80 : enemy, offset = rail ? 20 : 100;
    const defense = (avatar.level + offset) / (avatar.level + level + offset * 2);
    let resist = rail ? 0 : 0.1;
    const notes = [];
    const low = stance.startsWith('低血');
    const butterfly = !rail && avatar.id === 10000046 && !!stance;
    const reaction = stance.match(/蒸发|融化/)?.[0];
    let multiplier = 1;
    let extra = 0;
    let enemyAmp = 0, dotAmp = 0, ultAmp = 0;
    const withTeamAmp = state === '队伍易伤' && avatar.id === 1005;
    if (withTeamAmp && !hasTeamAmp(team)) {
        return '队伍易伤请至少加入桑博、桂乃芬、椒丘、卢卡中的一名。';
    }
    if (state) {
        if (avatar.id === 1210 && state === '吞火4层' && avatar.cons !== 6) {
            return '吞火第 4 层需要桂乃芬星魂 6。';
        }
        if (avatar.id === 1218 && /^烬煨[6-9]层$/.test(state) && avatar.cons !== 6) {
            return '烬煨超过 5 层需要椒丘星魂 6。';
        }
        if (!stances(avatar.id, avatar.cons).includes(state)) {
            return '该角色不支持这一战斗状态。';
        }
        const refine = avatar.weapon?.affix ?? 0;
        const valid = Number.isInteger(refine) && refine >= 1 && refine <= 5;
        if (butterfly) {
            const ratio = tables[avatar.id].stateRates?.[(avatar.talent?.e ?? 0) - 1];
            if (!ratio || !(input.hp > 0) || !(input.atkBase > 0) || !Number.isFinite(input.hp + input.atkBase)) {
                return '需要生命上限、基础攻击力和元素战技等级。';
            }
            const gain = Math.min(input.atkBase * 4, (input.hp * ratio) / 100);
            atk += gain;
            notes.push('蝶引来生 · 攻击力 +' + Math.round(gain) + '，普攻与重击转为火伤');
            if (low) {
                if (avatar.promoted) {
                    extra = 0.33;
                    notes.push('血之灶火 · 火伤 +33%');
                }
                if (avatar.weapon?.name === '护摩之杖' && valid) {
                    const homa = (input.hp * (1 + (refine - 1) * 0.2)) / 100;
                    atk += homa;
                    notes.push('护摩之杖 · 低血额外攻击力 +' + Math.round(homa));
                }
            }
        }
        else if (table?.vulnerability) {
            const amp = statusAmp(avatar, state);
            if (typeof amp === 'string') {
                return amp;
            }
            enemyAmp = amp.all;
            dotAmp = amp.dot;
            ultAmp = amp.ultimate;
            notes.push(amp.label);
        }
        else if (rail && !withTeamAmp) {
            const ratio = tables[avatar.id].stateRates?.[(avatar.passiveLevel ?? 0) - 1];
            if (!ratio) {
                return '未读取到希儿的再现天赋等级。';
            }
            extra = ratio / 100;
            notes.push('再现 · 伤害提高 ' + ratio + '%');
            if (avatar.quantumTrace) {
                resist -= 0.2;
                notes.push('割裂 · 量子抗性穿透 +20%');
            }
            const accelerated = state === '再现加速';
            if (accelerated && !(input.spdBase > 0)) {
                return '缺少基础速度，无法计算战技加速。';
            }
            const speed = input.spd + (accelerated ? input.spdBase * 0.25 : 0);
            if (accelerated && Number.isFinite(speed)) {
                notes.push('归刃 · 一层加速后速度 ' + speed.toFixed(2));
            }
            coneSpeed = speed;
        }
    }
    const night = avatar.id === 1102 && !!state && avatar.weapon?.name === '于夜色中';
    const cone = coneMode || night ? coneScenario(avatar, coneSpeed) : undefined;
    if (typeof cone === 'string') {
        return cone;
    }
    const originalAtk = atk;
    const originalRate = rate;
    if (cone) {
        notes.push(...cone.notes);
        atk += cone.attack;
        rate = Math.min(1, Math.max(0, crit + cone.crit));
    }
    const pyro = tables[avatar.id]?.skills.some(s => s.bonus === 'pyroDmg');
    const witch = !rail &&
        pyro &&
        new Set((avatar.artifacts ?? []).filter(a => a.setName === '炽烈的炎之魔女' && Number.isInteger(a.pos) && a.pos >= 1 && a.pos <= 5).map(a => a.pos)).size >=
            4;
    if (witch && butterfly) {
        extra += 0.075;
        notes.push('魔女四件套 · 开启战技一层，火伤 +7.5%');
    }
    if (reaction) {
        const mastery = input.mastery;
        if (!Number.isFinite(mastery) || mastery < 0) {
            return '面板缺少有效元素精通，请更新公开面板。';
        }
        const base = reaction === '融化' && pyro ? 2 : 1.5;
        if (witch) {
            notes.push('魔女四件套 · ' + reaction + '反应加成 +15%');
        }
        const refine = avatar.weapon?.affix ?? 0;
        if (reaction === '蒸发' && avatar.weapon?.name === '匣里灭辰' && Number.isInteger(refine) && refine >= 1 && refine <= 5) {
            const gain = 20 + 4 * (refine - 1);
            extra += gain / 100;
            notes.push('匣里灭辰 · 目标附水，伤害 +' + gain + '%');
        }
        multiplier = base * (1 + ((25 / 9) * mastery) / (mastery + 1400) + (witch ? 0.15 : 0));
        const aura = reaction === '蒸发' ? '火打水' : pyro ? '火打冰' : '冰打火';
        notes.push(aura + ' · ' + reaction + ' ×' + base + '，精通 ' + Math.round(mastery) + '，合计 ×' + multiplier.toFixed(3));
    }
    const elements = new Map([
        ['pyroDmg', '火'],
        ['cryoDmg', '冰'],
        ['electroDmg', '雷'],
        ['hydroDmg', '水']
    ]);
    let swirl = 0;
    if (team.includes('万叶')) {
        const manual = team.match(/万叶(\d+)精通/);
        const kazuha = teammates.find(x => x.id === 10000047);
        const mastery = manual ? Number(manual[1]) : kazuha?.combat?.mastery;
        if (!manual && kazuha && !kazuha.promoted) {
            return '展示柜中的枫原万叶尚未解锁风物之诗咏。可用「万叶800精通」模拟。';
        }
        if (mastery === undefined || !Number.isFinite(mastery) || mastery <= 0) {
            return '缺少万叶的有效元素精通。请在同一展示柜加入万叶，或指定数值，例如 /胡桃伤害 万叶800精通。';
        }
        const element = tables[avatar.id]?.skills.map(x => elements.get(x.bonus)).find(Boolean);
        if (!element) {
            return '此角色没有可应用万叶扩散增伤的技能。';
        }
        swirl = mastery * 0.0004;
        notes.push('万叶 · ' +
            (manual ? '指定' : '展示柜') +
            '精通 ' +
            Number(mastery.toFixed(1)) +
            '，假设已扩散' +
            element +
            '，' +
            element +
            '伤 +' +
            Number((swirl * 100).toFixed(2)) +
            '%');
    }
    const weapon = weaponBonus(rail ? undefined : avatar.weapon);
    if (weapon.description) {
        notes.push(weapon.description);
    }
    const soloResist = resist;
    const yelan = team.includes('夜兰') ? 0.2725 : 0;
    if (team.includes('钟离')) {
        resist -= 0.2;
        notes.push('钟离 · 玉璋护盾生效，近距离全抗降低 20%，负抗部分折半');
    }
    if (yelan) {
        notes.push('夜兰 · 玄掷玲珑按 7.5 秒估算，场上角色增伤 +27.25%');
    }
    const resistFactor = !rail && resist < 0 ? 1 - resist / 2 : 1 - resist;
    const allies = dotTeam ? teamDots(team, teammates, level, withTeamAmp) : [];
    if (typeof allies === 'string') {
        return allies;
    }
    if (dotTeam) {
        if (!avatar.talent?.q || !avatar.talent.e) {
            return '队伍引爆需要卡芙卡的战技和终结技等级，请更新面板。';
        }
        for (const ally of allies) {
            if (ally.amp) {
                enemyAmp += ally.amp.all;
                dotAmp += ally.amp.dot;
                ultAmp += ally.amp.ultimate;
            }
        }
        if (team.includes('卢卡')) {
            notes.push('裂伤按攻击倍率上限，目标生命上限较低时，队伍结果可能偏高。');
        }
        if (team.includes('黑天鹅')) {
            notes.push('奥迹引爆不含自然结算的无视防御与相邻伤害。');
        }
        notes.push(avatar.tortureTrace ? '已解锁折磨，战技与终结技均引爆队友状态。' : '未确认折磨行迹，仅战技引爆队友状态，终结技只计自身触电。');
    }
    const rows = [];
    const direct = new Map();
    const totals = [];
    for (const skill of tables[avatar.id]?.skills ?? []) {
        const lv = skill.slot === 't' ? avatar.passiveLevel : avatar.talent?.[skill.slot];
        if (!lv || !Number.isInteger(lv) || !skill.rates[lv - 1]) {
            continue;
        }
        if (butterfly && skill.slot === 'q' && low !== skill.title.includes('低血量')) {
            continue;
        }
        const dot = !!skill.dot;
        const source = skill.detonate;
        const triggerLv = source ? avatar.talent?.[source.slot] : undefined;
        const fraction = source ? source.rates[(triggerLv ?? 0) - 1] : 1;
        if (!fraction) {
            continue;
        }
        const trigger = source ? (source.slot === 'e' ? '战技' : '终结技') + ' Lv.' + triggerLv + ' 引爆 ' + Number((fraction * 100).toFixed(4)) + '%' : undefined;
        const qi = (avatar.talent?.q ?? 0) - 1;
        const ei = (avatar.talent?.e ?? 0) - 1;
        if ((skill.ultRate && !skill.ultRate[qi]) || (skill.ultCd && !skill.ultCd[qi]) || (skill.debt && !skill.debt[ei])) {
            continue;
        }
        const follow = !dot && (skill.slot === 't' || !!skill.follow);
        const ratio = Number(((skill.rates[lv - 1] + (skill.ultRate?.[qi] ?? 0)) * fraction).toFixed(7));
        const key = butterfly ? 'pyroDmg' : skill.bonus;
        if (reaction && key !== (pyro ? 'pyroDmg' : 'cryoDmg')) {
            continue;
        }
        const basic = skill.slot !== 'a' ? 0 : /重击|瞄准|蓄力/.test(skill.title) ? weapon.charged : /下落/.test(skill.title) ? 0 : weapon.normal;
        const baseBonus = (input[key] ?? 0) + (skill.selfBonus?.[lv - 1] ?? 0) / 100 + extra + basic + (skill.slot === 't' ? 0 : weapon[skill.slot]);
        const coneSlot = dot ? 'dot' : skill.follow && skill.slot === 'e' ? 't' : skill.slot;
        const innate = baseBonus + (cone?.[coneSlot] ?? 0) + (skill.follow && skill.slot === 'q' ? (cone?.follow ?? 0) : 0);
        const hitRate = dot ? 0 : skill.slot === 'q' ? Math.min(1, rate + weapon.qCrit) : rate;
        const bonus = innate + yelan + (elements.has(key) ? swirl : 0);
        const skillCd = cd + (skill.ultCd?.[qi] ?? 0) / 100;
        const critDamage = skillCd + (cone?.cd ?? 0) + (skill.slot === 'q' ? (cone?.ultCrit ?? 0) : 0);
        if (!Number.isFinite(innate) || innate < -1) {
            continue;
        }
        const baseHit = (atk * ratio) / 100;
        const innateIgnore = skill.naturalIgnore ?? 0;
        const staticDefense = innateIgnore ? (avatar.level + offset) / (avatar.level + offset + (level + offset) * (1 - innateIgnore)) : defense;
        const ignore = innateIgnore +
            (cone?.[dot ? 'dotIgnore' : 'allIgnore'] ?? 0) +
            (follow || (!dot && skill.slot === 'q') ? (cone?.ignore ?? 0) : 0) +
            (follow ? (cone?.followIgnore ?? 0) : 0);
        const effectiveDefense = ignore ? (avatar.level + offset) / (avatar.level + offset + (level + offset) * (1 - ignore)) : defense;
        const stateAmp = enemyAmp + (skill.debt?.[ei] ?? 0) / 100 + (dot ? dotAmp : skill.slot === 'q' ? ultAmp : 0);
        const soloAmp = withTeamAmp ? 0 : stateAmp;
        const vulnerability = stateAmp + (cone?.vulnerable ?? 0);
        const unreacted = baseHit * (1 + bonus) * effectiveDefense * resistFactor * (1 + vulnerability);
        const solo = baseHit * (1 + innate) * effectiveDefense * (1 - soloResist) * (1 + soloAmp) * multiplier * (1 + hitRate * critDamage);
        const participants = source && (source.slot === 'e' || avatar.tortureTrace) ? allies : [];
        const allyBase = participants.reduce((sum, a) => sum + a.value, 0) * fraction * resistFactor;
        const contributions = participants.length
            ? [
                { name: '自身触电', amount: Math.round(unreacted) },
                ...participants.map(a => ({ name: a.label, amount: Math.round(a.value * fraction * resistFactor * (1 + vulnerability)) }))
            ]
            : undefined;
        const normal = unreacted * multiplier + allyBase * (1 + vulnerability);
        const expected = normal * (1 + hitRate * critDamage);
        if (!Number.isFinite(expected)) {
            continue;
        }
        if (rail && !dot) {
            direct.set(skill.slot, expected);
        }
        if (source) {
            const hit = direct.get(source.slot);
            if (hit !== undefined) {
                totals.push({ index: rows.length + 1, title: (source.slot === 'e' ? '战技' : '终结技') + '直伤与引爆合计', expected: Math.round(hit + expected) });
            }
        }
        rows.push({
            dot,
            trigger,
            slot: skill.slot,
            contributions,
            title: contributions ? skill.title.split(' · ')[0] + ' · 队伍' : skill.title,
            lv,
            ratio,
            bonus,
            effectiveDefense,
            vulnerability,
            hitRate,
            critDamage,
            solo: Math.round(solo),
            baseline: cone
                ? Math.round(((originalAtk * ratio) / 100) * (1 + baseBonus) * staticDefense * resistFactor * (1 + stateAmp) * (1 + (dot ? 0 : originalRate) * skillCd) +
                    allyBase * (1 + stateAmp))
                : Math.round(unreacted * (1 + hitRate * critDamage) + allyBase * (1 + stateAmp)),
            normal: Math.round(normal),
            critical: dot ? null : Math.round(normal * (1 + critDamage)),
            expected: Math.round(expected)
        });
    }
    if (dotTeam && !rows.some(r => r.contributions)) {
        return '缺少可核对的引爆倍率，请刷新卡芙卡面板。';
    }
    if (rail) {
        const limits = {
            1305: '追击按成功触发一次计算，未按负面效果数量折算概率。',
            1220: '终结技按最高倍率。仅雷狩本次计入天赋增伤，未模拟后续回合与行迹。',
            1223: '猎物追击单列，未计附加伤害、额外行迹及终结技触发的追击合计。',
            1221: '勘破含终结技暴伤，灭的六次随机攻击只列单段，未计相邻伤害。',
            1222: '浮元群攻和额外单体分列，额外攻击可能命中其他目标。',
            1314: '强化追击含终结技倍率提升，未计当品暴伤和收债人附伤。',
            1112: '战技与账账按负债证明计算，强化含终结技倍率与暴伤。普攻未计透支。',
            1107: '标记额外伤害与战技本体分列，反击不计终结技强化。',
            1008: '未计天赋随已损失生命值变化的增伤。',
            1109: '仅普通战技，不计天赋附加伤害。',
            1312: '终结技仅单段，不计冻结附加伤害。',
            1214: '追击单段与三段集火为两种情形，不叠加。未计削韧增伤。',
            1001: '按存护三月七计算，反击为单次，不计冻结附加伤害。',
            1104: '只计直伤，不计冻结附加伤害。',
            1301: '按普通普攻计算，不计击破伤害。',
            1206: '未计剑势附加伤害和终结技攻击增益。',
            1209: '追击按触发后单次计算，不计触发概率和智剑连心双暴增益。'
        };
        if (limits[avatar.id]) {
            notes.push(limits[avatar.id]);
        }
    }
    if (rows.some(r => r.dot)) {
        notes.push(avatar.id === 1307
            ? '奥迹按不同层数自然结算，7 层起无视 20% 防御。不计减防、揭露及邻伤。'
            : avatar.id === 1111
                ? '裂伤取攻击倍率上限，实际基础值不超过目标生命上限的 24%。' + (state ? '' : '未计终结技易伤。')
                : avatar.id === 1103
                    ? '触电按战技单回合计算，未计天赋附加伤害。'
                    : avatar.id === 1218
                        ? state
                            ? '烬煨按已有层数，不新增层数或计入星魂减抗。'
                            : '烬煨按单回合计算，不计烬煨易伤和终结技易伤。'
                        : avatar.id === 1109
                            ? '灼烧仅计自身单回合伤害。'
                            : avatar.id === 1108
                                ? state
                                    ? '风化按单回合一层或五层分别计算。'
                                    : '风化按单回合一层或五层分别计算，未计终结技易伤。'
                                : avatar.id === 1005
                                    ? dotTeam
                                        ? withTeamAmp
                                            ? '按已有满层及终结技生效估算，不计队友光锥、减抗或额外星魂倍率。'
                                            : '队友按面板计算，未计临时光锥增益及额外易伤。'
                                        : '仅计自身触电，引爆与直伤分列。未计其他持续效果。'
                                    : state
                                        ? '仅计自身灼烧，按命中前的吞火层数计算，不追加新层数。'
                                        : '仅计自身灼烧，引爆与直伤分列。未计吞火易伤。');
        notes.push('假设状态已命中，持续伤害与引爆不暴击。');
    }
    if ([1204, 1013, 1003].includes(avatar.id) && rows.some(r => r.slot === 't')) {
        notes.push(avatar.id === 1204
            ? '神君按单段或十段全中同一目标分别估算，不叠加两行。'
            : avatar.id === 1013
                ? '目标生命值降至一半或以下，计算一次追击对单体的伤害。'
                : '击破充能满 3 点，计算一次追击对单体的伤害。');
    }
    if (!rows.length) {
        return '暂时没有可核对的技能倍率或等级，请查看角色面板。';
    }
    return {
        game,
        totals,
        allies,
        ampTotals: withTeamAmp
            ? { direct: enemyAmp + (cone?.vulnerable ?? 0), dot: enemyAmp + dotAmp + (cone?.vulnerable ?? 0), ultimate: enemyAmp + ultAmp + (cone?.vulnerable ?? 0) }
            : undefined,
        team,
        resistFactor,
        notes,
        stance,
        reaction,
        multiplier,
        butterfly,
        atk,
        crit: rate,
        cd: cd + (cone?.cd ?? 0),
        coneMode,
        rows,
        level,
        resist,
        defense
    };
}

export { damage, defaultEnemy, hasDamageTable, stances, weaponBonus };
