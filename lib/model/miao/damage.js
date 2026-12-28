import { tables } from './damageTables.js';

function stances(id) {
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
function damage(game, avatar, stance = '') {
    const rail = game === 'sr';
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
    const rate = Math.min(1, Math.max(0, crit));
    const level = rail ? 80 : 90, offset = rail ? 20 : 100;
    const defense = (avatar.level + offset) / (avatar.level + level + offset * 2);
    let resist = rail ? 0 : 0.1;
    const notes = [];
    const low = stance.startsWith('低血');
    const butterfly = !rail && avatar.id === 10000046 && !!stance;
    const reaction = stance.match(/蒸发|融化/)?.[0];
    let multiplier = 1;
    let extra = 0, skillBonus = 0, ultimateCrit = 0;
    if (stance) {
        if (!stances(avatar.id).includes(stance) || rail !== (avatar.id === 1102)) {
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
        else if (rail) {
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
            const accelerated = stance === '再现加速';
            if (accelerated && !(input.spdBase > 0)) {
                return '缺少基础速度，无法计算战技加速。';
            }
            const speed = input.spd + (accelerated ? input.spdBase * 0.25 : 0);
            if (accelerated && Number.isFinite(speed)) {
                notes.push('归刃 · 一层加速后速度 ' + speed.toFixed(1));
            }
            if (avatar.weapon?.name === '于夜色中' && valid) {
                if (!(speed > 0) || !Number.isFinite(speed)) {
                    return '缺少速度，无法计算光锥层数。';
                }
                const stacks = Math.min(6, Math.max(0, Math.floor((speed - 100) / 10)));
                skillBonus = (stacks * (5 + refine)) / 100;
                ultimateCrit = 2 * skillBonus;
                notes.push('于夜色中 · ' + stacks + ' 层，普攻与战技增伤 ' + Math.round(skillBonus * 100) + '%，终结技暴伤 +' + Math.round(ultimateCrit * 100) + '%');
            }
        }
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
    const rows = [];
    for (const skill of tables[avatar.id]?.skills ?? []) {
        const lv = avatar.talent?.[skill.slot];
        if (!lv || !Number.isInteger(lv) || !skill.rates[lv - 1]) {
            continue;
        }
        if (butterfly && skill.slot === 'q' && low !== skill.title.includes('低血量')) {
            continue;
        }
        const ratio = skill.rates[lv - 1];
        const key = butterfly ? 'pyroDmg' : skill.bonus;
        if (reaction && key !== (pyro ? 'pyroDmg' : 'cryoDmg')) {
            continue;
        }
        const bonus = (input[key] ?? 0) + extra + (skill.slot === 'q' ? 0 : skillBonus);
        const critDamage = cd + (skill.slot === 'q' ? ultimateCrit : 0);
        if (!Number.isFinite(bonus) || bonus < -1) {
            continue;
        }
        const unreacted = ((atk * ratio) / 100) * (1 + bonus) * defense * (1 - resist);
        const normal = unreacted * multiplier;
        const expected = normal * (1 + rate * critDamage);
        if (!Number.isFinite(expected)) {
            continue;
        }
        rows.push({
            slot: skill.slot,
            title: skill.title,
            lv,
            ratio,
            bonus,
            baseline: Math.round(unreacted * (1 + rate * critDamage)),
            normal: Math.round(normal),
            critical: Math.round(normal * (1 + critDamage)),
            expected: Math.round(expected)
        });
    }
    if (!rows.length) {
        return '暂时没有可核对的技能倍率或等级，请查看角色面板。';
    }
    return { game, notes, stance, reaction, multiplier, butterfly, atk, crit: rate, cd, rows, level, resist, defense };
}

export { damage, stances };
