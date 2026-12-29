const pct = (v) => Number((100 * v).toFixed(3)) + '%';
function nihilityState(a, table, soul) {
    const q = (a.talent?.q ?? 0) - 1, e = (a.talent?.e ?? 0) - 1, t = (a.passiveLevel ?? 0) - 1;
    const traces = a.nihilityTraces ?? [];
    const has = (name) => traces.includes(name);
    const shred = table.shred?.[q] ?? 0;
    const field = shred > 0;
    const notes = [];
    const lines = [];
    const show = (label, v) => {
        if (v) {
            lines.push({ label, value: pct(v) });
        }
    };
    let crit = 0, cd = 0, pen = 0, bonus = 0, amp = 0, ultAmp = 0, factor = 1, ultPen = 0, ultBonus = 0, followBonus = 0, dotFactor = 1;
    show('敌方防御降低', shred);
    if (table.shred && !field) {
        notes.push('终结技等级缺失，未计减防与结界。');
    }
    if (a.id === 1106) {
        pen = soul >= 4 && e >= 0 && e < 15 ? 0.12 : 0;
        bonus = (has('痛击') ? 0.2 : 0) + (has('追歼') && e >= 0 && e < 15 ? 0.2 : 0);
        show('四魂 · 冰抗降低', pen);
        show('负面目标 · 增伤', bonus);
        if (has('秘策')) {
            show('全队效果命中', 0.1);
        }
        if (table.energy?.[t]) {
            lines.push({ label: '攻击后回能 · 每次', value: '+' + table.energy[t] });
        }
        notes.push('假设敌方已有负面效果。各行独立估算，追歼仅限战技驱散后的下一击。');
        if (soul >= 6) {
            notes.push('六魂附伤单列，每次攻击后触发一次。');
        }
    }
    else if (a.id === 1308) {
        crit = soul >= 1 ? 0.18 : 0;
        pen = soul >= 6 ? 0.2 : 0;
        ultPen = table.pen?.[t] ?? 0;
        ultAmp = soul >= 4 ? 0.08 : 0;
        bonus = has('雷心') ? 0.9 : 0;
        factor = has('奈落') ? 1.6 : 1;
        show('终结技期间 · 降抗', ultPen);
        show('一魂 · 对负面目标暴击', crit);
        show('四魂 · 终结技易伤', ultAmp);
        show('六魂 · 终结技穿透', pen);
        if (factor > 1) {
            show('奈落 · 原伤害倍率', factor);
            notes.push('奈落按另有' + (soul >= 2 ? '一' : '两') + '名虚无队友计算，未计队友自身增益。');
        }
        if (bonus) {
            notes.push('雷心按已有三层增伤 90%。六次随机伤害仅计入单体集火，合计追加 150% 攻击力。');
        }
        notes.push('按负面目标、集真赤充足估算。天赋降抗仅在终结技期间生效。');
        if (soul >= 6) {
            notes.push('六魂普攻与战技视为终结技伤害，享受终结技易伤与穿透。');
        }
    }
    else if (a.id === 1410) {
        amp = table.amp?.[e] ?? 0;
        pen = soul >= 4 && field ? 0.2 : 0;
        dotFactor = soul >= 1 ? 1.16 : 1;
        const hit = a.combat?.effect_hit;
        if (has('珍珠的琴弦') && hit !== undefined && Number.isFinite(hit)) {
            bonus = Math.min(6, Math.max(0, Math.floor(hit * 10 + 1e-8) - 6)) * 0.15;
        }
        show('战技 · 全体易伤', amp);
        show('珍珠的琴弦 · 增伤', bonus);
        show('四魂 · 全属性降抗', pen);
        if (soul >= 1) {
            show('一魂 · 持续伤害倍率', dotFactor);
        }
        notes.push('持续伤害按每种每层列出，不暴击。裂伤取敌方生命上限 20% 与攻击倍率的较小值，图中列攻击倍率上限。');
        if (field) {
            notes.push('结界持续 3 回合，单次行动最多触发 ' + (soul >= 6 ? 12 : 8) + ' 次追加，不递归触发。');
        }
        if (soul >= 2 && field && bonus) {
            notes.push('二魂使珍珠的琴弦增伤覆盖全队。');
        }
    }
    else if (a.id === 1507) {
        if (!field) {
            return '千冶·刃的结界需要终结技等级，请刷新角色面板。';
        }
        amp = table.ultAmp?.[q] ?? 0;
        cd = table.cd?.[q] ?? 0;
        crit = 0.2;
        pen = soul >= 1 ? 0.2 : 0;
        followBonus = soul >= 2 ? 0.75 : 0;
        if (has('万淬心')) {
            bonus = soul >= 4 ? 1 : 0.5;
            ultBonus = 0.75;
            notes.push('万淬心按另有一名虚无队友计算，终结技额外增伤 75%。');
        }
        show('煞火缠身 · 易伤', amp);
        show('无量忿怒 · 暴击', crit);
        show('无量忿怒 · 暴伤', cd);
        show('一魂 · 全属性降抗', pen);
        show('二魂 · 追击增伤', followBonus);
        show('万淬心 · 全队增伤', bonus);
        notes.push('按结界开启、目标处于煞火缠身估算，强化普攻与战技按生命上限计算。集火已含主击。');
        if (followBonus) {
            notes.push('二魂终结技视为追加攻击。' + (soul >= 6 ? '六魂使终结技倍率变为原倍率的 150%。' : ''));
        }
    }
    return { title: '战斗效果', extra: '按已生效计算', lines, notes, shred, amp, crit, cd, pen, bonus, ultAmp, ultPen, ultBonus, followBonus, factor, dotFactor };
}

export { nihilityState };
