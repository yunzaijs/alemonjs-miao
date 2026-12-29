const pct = (v) => Number((v * 100).toFixed(4)) + '%';
function dragonHits(form, side, soul, heart, roar) {
    const weights = form === 'plain'
        ? [0.3, 0.7]
        : form === 'first'
            ? [0.33, 0.33, 0.34]
            : form === 'wave'
                ? [0.3, 0.3, 0.4]
                : form === 'second'
                    ? side
                        ? [0.5, 0.5]
                        : [0.2, 0.2, 0.2, 0.2, 0.2]
                    : side
                        ? [0.25, 0.25, 0.25, 0.25]
                        : [0.142, 0.142, 0.142, 0.142, 0.142, 0.142, 0.148];
    const start = side && form !== 'wave' ? 3 : 0;
    let amp = 0, cd = 0, both = 0;
    for (const [index, w] of weights.entries()) {
        const hit = start + index;
        const gain = heart * Math.min(hit * (soul ? 2 : 1), soul ? 10 : 6);
        const crit = roar * Math.max(0, hit - 2);
        amp += w * gain;
        cd += w * crit;
        both += w * gain * crit;
    }
    return { amp, weighted: (bonus) => (bonus > -1 ? cd + (both - amp * cd) / (1 + bonus) : 0) };
}
function destructionState(a, table, soul) {
    const q = (a.talent?.q ?? 0) - 1, e = (a.talent?.e ?? 0) - 1, t = (a.passiveLevel ?? 0) - 1;
    const has = (name) => a.destructionTraces?.includes(name);
    const base = a.combat?.atkBase ?? 0;
    const hp = a.combat?.hp ?? 0;
    const lines = [];
    const notes = [];
    const show = (label, value) => lines.push({ label, value });
    const buff = (label, v) => {
        if (v) {
            show(label, pct(v));
        }
    };
    let bonus = 0, cd = 0, crit = 0, attack = 0, pen = 0, ignore = 0;
    if (t < 0 || t >= 15) {
        notes.push('缺少天赋等级，未计天赋加成及依赖天赋的变身伤害。');
    }
    if (a.id === 1014) {
        bonus = table.amp?.[t] ?? 0;
        crit = has('龙之骑士') ? 0.2 : 0;
        cd = has('星之冠冕') ? 0.82 : 0;
        ignore = soul >= 2 ? 0.15 : 0;
        pen = soul >= 4 ? 0.2 : 0;
        buff('龙之炉心 · 增伤', bonus);
        buff('龙之骑士 · 暴击', crit);
        buff('星之冠冕 · 暴伤', cd);
        buff('二魂 · 无视防御', ignore);
        buff('四魂 · 风抗穿透', pen);
        if (soul) {
            buff('一魂 · 终结技增伤', 0.6);
        }
        if (soul >= 6) {
            buff('六魂 · 终结技额外穿透', 0.2);
        }
        notes.push('按已施放战技、我方已开终结技、累计炉心与抗穿层数叠满估算。四点炉心行要求消耗后能回满能量。');
        notes.push('强化普攻按敌方人数分别计算，集火已含全体攻击。未计吉尔伽美什提供的连携增益。');
    }
    else if (a.id === 1404) {
        crit = has('血祥罩衫') ? Math.max(0, Math.min(40, Math.floor((hp - 4000) / 100))) * 0.012 : 0;
        if (table.enter?.[t]) {
            show('血仇 · 生命上限', Math.round(hp * 1.5).toLocaleString('en-US'));
        }
        buff('血祥罩衫 · 暴击', crit);
        buff('进入血仇 · 基础回复', table.enter?.[t] ?? 0);
        buff('终结技 · 基础回复', table.recover?.[q] ?? 0);
        if (soul >= 2) {
            buff('血仇 · 无视防御', 0.15);
        }
        if (soul >= 4) {
            buff('血仇 · 暴伤', 0.3);
        }
        notes.push('万死无悔消耗当前生命的 50%。弑神登神和血仇终结技按生命上限提升 50% 计算，其余行按入场面板。');
        notes.push('弑神登神消耗 ' + (soul >= 6 ? 100 : 150) + ' 点充能。' + (soul ? '一魂起全体按提高后的主目标倍率结算。' : '相邻行仅计一名敌人。'));
    }
    else if (a.id === 1213) {
        cd = has('起蛰') ? 0.24 : 0;
        buff('亢心 · 每层增伤', table.stacks?.[t] ?? 0);
        buff('叱咤 · 每层暴伤', table.roar?.[e] ?? 0);
        buff('起蛰 · 虚数弱点暴伤', cd);
        if (soul >= 6) {
            buff('六魂 · 盘拏耀跃穿透', 0.6);
        }
        notes.push('每次从零层开始。亢心每段后增加 ' + (soul ? '2 层，最多 10' : '1 层，最多 6') + ' 层。二、三级强普从第四段起叠加叱咤，按各段权重计算。');
        notes.push('按虚数弱点目标估算。相邻行只计单个目标。' + (soul >= 6 ? '六魂按队友已施放三次终结技。' : ''));
    }
    else if (a.id === 1509) {
        ignore = table.ignore?.[e] ?? 0;
        const king = has('王霸的竞逐') ? 0.2 + Math.min(1, Math.max(0, ((table.energy ?? 0) - 140) / 100)) : 0;
        attack = king + (soul && ignore ? 0.6 : 0);
        cd = king + (has('英雄的孤傲') ? 1.5 : 0);
        pen = soul >= 6 ? 0.2 : 0;
        buff('王来承认 · 无视防御', ignore);
        buff('战斗攻击提升', attack);
        buff('战斗暴伤提升', cd);
        buff('王来背负 · 终结技增伤', table.ult?.[t] ?? 0);
        buff('六魂 · 全属性穿透', pen);
        if (table.link?.[t]) {
            buff('连携 · Saber 风伤倍率', table.link[t]);
        }
        notes.push('按王来承认与王来背负生效、兴致累计满层估算。集火含全体命中及十次弹射。' + (soul >= 6 ? '六魂按三点黄金律。' : ''));
        notes.push('连携需与 Saber 累计攻击八次。只计算自身雷伤，不代入 Saber 的面板。');
    }
    else if (a.id === 1408) {
        cd = table.cd?.[t] ?? 0;
        bonus = has('身承炎炬万千') ? 0.45 : 0;
        attack = has('照见英雄本色') ? 1 : 0;
        buff('队友指定 · 暴伤', cd);
        buff('治疗或护盾 · 增伤', bonus);
        buff('照见英雄本色 · 攻击', attack);
        buff('变身额外攻击', table.attack?.[t] ?? 0);
        if (soul >= 2) {
            buff('变身 · 物理穿透', 0.2);
        }
        if (table.attack?.[t]) {
            show('弑魂之炽', soul >= 4 ? '8 层' : '4 层');
        }
        notes.push('按已获队友指定、治疗或护盾且行迹叠满。血棘渡亡起按变身状态估算，最后一击按正常结束、单人承受。');
        notes.push('弑魂焚诏含四次弹射，每层提高原倍率 20%。死星天裁含十六段与均分伤害。' + (soul >= 6 ? '六魂额外真伤按单体总伤害 36% 计入。' : ''));
    }
    if ((attack || table.attack?.[t]) && !(base > 0 && Number.isFinite(base))) {
        return '缺少基础攻击力，请刷新角色面板。';
    }
    function skill(s) {
        const { form, side, slot } = s;
        const hits = a.id === 1213 ? dragonHits(form, !!side, soul, table.stacks?.[t] ?? 0, table.roar?.[e] ?? 0) : undefined;
        const blood = form === 'blood' || form === 'vendetta';
        const transform = a.id === 1408 && !!form;
        let add = 0, amp = hits?.amp ?? 0, critical = 0, pierce = 0;
        if (a.id === 1014) {
            if (form === 'core') {
                add = 400 * ((table.core?.[e] ?? 0) + (soul >= 2 ? 0.07 : 0));
            }
            if (slot === 'q') {
                if (soul) {
                    amp = 0.6;
                }
                if (soul >= 6) {
                    pierce = 0.2;
                }
            }
        }
        else if (a.id === 1509) {
            if (form === 'treasure' && soul >= 2) {
                add = side ? 50 : 100;
            }
            if (slot === 'q') {
                amp = table.ult?.[t] ?? 0;
                if (soul >= 6) {
                    critical = 3;
                    if (form === 'rain') {
                        add = 800;
                    }
                }
            }
        }
        else if (blood) {
            if (soul >= 4) {
                critical = 0.3;
            }
            if (form === 'vendetta' && soul) {
                add = 30;
            }
        }
        else if (transform) {
            if (soul) {
                critical = 0.5;
            }
            if (soul >= 2) {
                pierce = 0.2;
            }
        }
        else if (form === 'third' && soul >= 6) {
            pierce = 0.6;
        }
        return {
            add,
            amp,
            critical,
            pierce,
            hits,
            ignore: blood && soul >= 2 ? 0.15 : 0,
            life: blood ? 1.5 : 1,
            ratio: form === 'counter' ? (soul >= 4 ? 2.6 : 1.8) : 1,
            scale: 1,
            enemy: 0,
            truth: form === 'meteor' && soul >= 6 ? 0.36 : 0,
            atk: transform ? (table.attack?.[t] ?? 0) * base : 0
        };
    }
    return {
        vulnerability: 0,
        title: '战斗效果',
        extra: '按下列条件估算',
        lines,
        notes,
        skill,
        attack: attack ? base * attack : 0,
        bonus,
        crit,
        cd,
        pen,
        ignore
    };
}

export { destructionState };
