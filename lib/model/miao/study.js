const pct = (x) => Number((100 * x).toFixed(3)) + '%';
function studyState(a, table, soul) {
    const { id } = a;
    const q = (a.talent?.q ?? 0) - 1, e = (a.talent?.e ?? 0) - 1, t = (a.passiveLevel ?? 0) - 1;
    const has = (name) => a.studyTraces?.includes(name);
    const base = a.combat?.atkBase ?? 0, hp = a.combat?.hp ?? 0;
    const lines = [], notes = [];
    const show = (label, value) => lines.push({ label, value });
    const buff = (label, x) => {
        if (x) {
            show(label, pct(x));
        }
    };
    let attack = 0, bonus = 0, cd = 0, crit = 0, pen = 0, ignore = 0, vulnerability = 0;
    const layers = soul ? 63 : 42;
    const shining = soul >= 4 ? 12 : 10;
    if (id === 1401) {
        attack = table.attack?.[q] ?? 0;
        cd = has('视界外来信') ? 0.8 : 0;
        pen = soul >= 6 ? 0.2 : 0;
        if (table.main?.[t]) {
            show('解读 · 计入层数', String(layers));
        }
        buff('终结技 · 攻击提升', attack);
        buff('视界外来信 · 暴伤', cd);
        buff('六魂 · 冰抗穿透', pen);
        notes.push('按双智识、终结技增益生效、主目标 42 层解读估算。' + (soul ? '一魂额外计入 21 层。' : '') + (has('饥饿的地景') ? '谜底按 99 层。' : ''));
        if (has('冷漠的诚实')) {
            notes.push('冷漠的诚实仅提高强化战技伤害 50%。');
        }
    }
    else if (id === 1405) {
        bonus = (table.amp?.[t] ?? 0) + (has('必要的留白') ? 0.5 : 0);
        cd = soul >= 6 && has('必要的留白') ? 1.4 : 0;
        ignore = (has('质性的嬗变') ? 0.28 : 0) + (soul ? 0.16 : 0);
        pen = soul >= 2 ? 0.2 : 0;
        attack = soul >= 4 ? 0.6 : 0;
        buff('质性揭露 · 增伤', table.amp?.[t] ?? 0);
        buff('无视防御与减防合计', ignore);
        buff('全属性降抗', pen);
        buff('四魂 · 两层攻击', attack);
        buff('必要的留白 · 暴伤', cd);
        notes.push('按双智识、已施放战技、七种弱点估算。单次五段集火已含首击，额外战技不重复叠入。');
        if (soul >= 6) {
            notes.push('六魂按原伤害的 130% 计算，已解锁的必要的留白同时提供增伤和暴伤。');
        }
    }
    else if (id === 1302) {
        crit = shining * (table.crit?.[t] ?? 0);
        cd = soul && crit ? shining * 0.04 : 0;
        bonus = has('勇气') ? 0.15 : 0;
        buff('升格 · 暴击率', crit);
        buff('一魂 · 暴伤', cd);
        buff('勇气 · 增伤', bonus);
        if (soul >= 6) {
            buff('终结技无视防御', 0.3);
        }
        notes.push('按 ' + shining + ' 层升格、敌方生命不高于 50% 估算。180 能量集火含全体首击和六次弹射。');
        if (soul >= 2) {
            notes.push('两档群攻按至少三名敌人计二魂攻击 +40%，单体集火不计。');
        }
    }
    else if (id === 1508) {
        cd = (table.cd?.[t] ?? 0) * (soul >= 4 ? 2 : 1);
        vulnerability = table.vuln?.[q] ?? 0;
        attack = has('秉持优雅') ? 1.5 : 0;
        pen = (attack ? 0.15 : 0) + (soul >= 6 ? 0.2 : 0);
        buff('宝石魔术 · 暴伤', cd);
        buff('终结技 · 易伤', vulnerability);
        buff('秉持优雅 · 攻击', attack);
        buff('量子抗性穿透', pen);
        if (table.link?.[t]) {
            buff('连携 · Archer 倍率', table.link[t]);
        }
        notes.push('假设终结技易伤已生效、战技点发生变化。强化战技按实际消耗宝石分档，每三点一次弹射，含首击。连携只计本人。');
        if (soul >= 2) {
            notes.push('二魂战技增伤 30%，并按原伤害的 130% 计算。');
        }
    }
    else if (id === 1510) {
        pen = (table.pen?.[t] ?? 0) + (soul >= 4 && table.pen?.[t] ? 0.1 : 0) + (soul >= 6 ? 0.2 : 0);
        cd = table.cd?.[t] ?? 0;
        bonus = table.amp?.[e] ?? 0;
        buff('领航旗语 · 全队增伤', bonus);
        buff('助战 · 抗性穿透', pen);
        buff('助战 · 暴伤', cd);
        buff('裁决 · 额外增伤', table.judge?.[t] ?? 0);
        buff('歼破 · 额外暴伤', table.siege?.[t] ?? 0);
        notes.push('裁决和歼破为两套独立估算。助战按战技伤害计算，区分本人和队友发动。终结技使用技能说明的单体与群体总倍率。');
        if (soul >= 6) {
            notes.push('六魂助战增伤 75%。满源能额外脉冲单列，不假设整段操作次数。');
        }
    }
    else if (id === 1512) {
        const mt = (a.musicianTalent ?? 0) - 1;
        const mood = soul >= 2 ? 70 : 44;
        crit = has('重构谐乐') ? 0.5 : 0;
        pen = soul >= 2 ? 0.18 : 0;
        ignore = table.ignore?.[t] ? table.ignore[t] + mood * 0.005 : 0;
        bonus = (table.amp?.[mt] ?? 0) + mood * (table.step?.[mt] ?? 0);
        vulnerability = table.vuln?.[mt] ?? 0;
        show('假设气氛值', String(mood));
        show('晴空乐手 · 生命上限', Math.round(0.7 * hp).toLocaleString('en-US'));
        buff('结界 · 全队无视防御', ignore);
        buff('全员登台 · 易伤', vulnerability);
        buff('Fever · 增伤', bonus);
        buff('终结技 · 目标回能', table.energy?.[q] ?? 0);
        buff('战技 · 忆灵回复比例', table.heal?.[e] ?? 0);
        buff('全属性穿透', pen);
        if (has('偏离和弦')) {
            show('队友攻击较高 · 加攻', '+' + Math.round(hp * (0.16 + 0.004 * mood)).toLocaleString('en-US'));
            buff('其他队友 · 暴伤', 0.4 + 0.015 * mood);
        }
        if (soul) {
            buff('一魂 · 记录转真伤', 0.11 + 0.001 * mood);
        }
        notes.push('普攻按召唤前估算。忆灵技按三位乐手登台、上述气氛值估算每位乐手对单个目标的伤害。');
        if (!table.amp?.[mt] || !a.musicianSkill) {
            notes.push('缺少忆灵技能或天赋等级，未估算忆灵伤害。');
        }
        if (soul) {
            notes.push('一魂记录值由实战决定，只列换算比例，不计入期望。');
        }
    }
    else if (id === 1317) {
        notes.push('结印时弱点击破效率提高 50%。前两段命中同一主目标，第三段攻击全体。天赋击破按零充能和满充能分别列出。');
        show('充能上限', soul >= 6 ? '15' : '10');
        if (soul) {
            buff('结印 · 无视防御', 0.15);
        }
        if (soul >= 2) {
            buff('前两段 · 主目标削韧提升', 0.5);
        }
        if (has('海鸣')) {
            buff('海鸣 · 超击破转化', 0.6);
        }
    }
    if (t < 0 || t >= 15) {
        notes.push('天赋等级缺失，相关效果未计入。');
    }
    if ((attack || (id === 1302 && soul >= 2)) && !(Number.isFinite(base) && base > 0)) {
        return '缺少基础攻击力，请刷新角色面板。';
    }
    function skill(s) {
        const { slot, action } = s;
        let add = 0, amp = 0, critical = 0, def = 0, atk = 0, ratio = 1, scale = 1, life = 1, enemy = 0;
        if (id === 1401) {
            if (action === 'main' || action === 'near' || action === 'far') {
                add = 200 * layers * ((action === 'main' ? table.main : table.side)?.[t] ?? 0);
                if (has('冷漠的诚实')) {
                    amp = 0.5;
                }
            }
            if (slot === 'q') {
                add = (has('饥饿的地景') ? 99 : 0) + (soul >= 6 ? (action === 'one' ? 400 : action === 'two' ? 250 : 140) : 0);
            }
        }
        else if (id === 1405) {
            if (slot === 'e') {
                amp = action === 'crowd' ? 1 : 0.2;
            }
            if (soul >= 6) {
                scale = 1.3;
            }
        }
        else if (id === 1302 && slot === 'q') {
            if (soul >= 2 && action !== 'single') {
                atk = base * 0.4;
            }
            if (soul >= 6) {
                def = 0.3;
            }
        }
        else if (id === 1508 && slot === 'e' && soul >= 2) {
            amp = 0.3;
            scale = 1.3;
        }
        else if (id === 1510) {
            if (action?.startsWith('judge')) {
                amp = (table.judge?.[t] ?? 0) + (slot === 'q' ? (table.ult?.[t] ?? 0) : 0);
            }
            if (action?.startsWith('siege')) {
                critical = (table.siege?.[t] ?? 0) + (s.assist ? (table.skill?.[t] ?? 0) : 0);
            }
            if (s.assist && soul && !action?.endsWith('Ally')) {
                add = 100 * (table.extra?.[t] ?? 0);
            }
            if (s.assist && soul >= 6) {
                amp += 0.75;
            }
            if (soul >= 2 && slot !== 'a') {
                scale = 1.3;
            }
        }
        else if (id === 1512) {
            if (s.spiritHit) {
                life = 0.7;
                if (soul >= 6) {
                    ratio = 2;
                }
            }
            else {
                amp = -bonus;
                def = -ignore;
                enemy = -vulnerability;
            }
        }
        else if (id === 1317 && soul && action === 'seal') {
            def = 0.15;
        }
        return { add, amp, critical, pierce: 0, ignore: def, atk, ratio, life, hits: undefined, truth: 0, scale, enemy };
    }
    return {
        title: id === 1512 ? '晴空乐手与队伍增益' : '战斗效果',
        extra: '按下列条件估算',
        lines,
        notes,
        skill,
        attack: attack ? base * attack : 0,
        bonus,
        crit,
        cd,
        pen,
        ignore,
        vulnerability
    };
}

export { studyState };
