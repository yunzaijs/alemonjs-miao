const huntIds = new Set([1102, 1002, 1209, 1206, 1220, 1223, 1305, 1112, 1015, 1504]);
function huntState(a, table, rank, enhanced) {
    const id = a.id, two = rank >= 2, four = rank >= 4, six = rank === 6;
    const lines = [];
    const notes = [];
    const line = (label, value) => lines.push({ label, value });
    let attack = 0, crit = 0, cd = 0, pen = 0, ignore = 0, bonus = 0, vulnerability = 0;
    const q = (a.talent?.q ?? 0) - 1;
    switch (id) {
        case 1102:
            crit = 0.15;
            ignore = enhanced ? 0.2 : 0;
            line('敌方生命 ≤80%', enhanced ? '暴击 +15% · 无视防御20%' : '暴击率 +15%');
            if (two) {
                line('战技加速上限', '2层 · 再现加速时计入');
            }
            if (four) {
                line('消灭目标', '能量 +15');
            }
            if (six) {
                line('乱蝶 · 每次受击后', enhanced ? '3回合 · 30%真伤' : '1回合 · 15%附伤');
            }
            break;
        case 1002:
            crit = 0.12;
            line('敌方生命 ≥50%', '暴击率 +12%');
            if (two) {
                line('天赋冷却', '缩短1回合');
            }
            if (four) {
                line('终结技消灭目标', '立即行动');
            }
            if (six) {
                line('战技触发减速', '额外减速8%');
            }
            if (table.huntSlow?.[q]) {
                notes.push('终结技按目标已减速计算，额外倍率 +' + table.huntSlow[q] + '%。');
            }
            break;
        case 1209:
            line('攻击已冻结目标', '单次附伤 · 攻击60%');
            if (two) {
                line('智剑连心', '能量恢复效率 +10%');
            }
            if (four) {
                pen = 0.12;
                line('自身生命 ≥80%', '冰抗穿透 +12%');
            }
            if (six) {
                line('击杀时已有增益', '智剑与终结技延长1回合');
            }
            break;
        case 1206: {
            line('战技命中已击破目标', '恢复1战技点');
            if (two) {
                line('剑势触发后1回合', '受到伤害 −20%');
            }
            if (four) {
                line('击破特攻', '+40% · 不计入直伤');
            }
            const speed = table.huntSpeed?.[(a.passiveLevel ?? 0) - 1];
            if (six) {
                line('入场1层 · 最多2层', speed ? '满层速度 +' + Number((speed * 2).toFixed(3)) + '%' : '天赋加速');
            }
            break;
        }
        case 1220:
            line('终结技 · 六次连击', '逐次叠层 · 收尾 +50%');
            if (two) {
                line('队伍追击 · 每回合至多6次', '飞黄 +1');
            }
            if (four) {
                line('天赋追击 · 削韧翻倍', '速度 +8% · 2回合');
            }
            if (six) {
                line('雷狩视为终结技', '倍率 +140% · 穿透20%');
            }
            break;
        case 1223:
            line('入场 / 天赋附伤', '能量 +20 / +2');
            if (two) {
                cd = 0.4;
                line('全队攻击猎物', '暴伤 +40%');
            }
            if (four) {
                bonus = 0.2;
                line('终结技后2回合', '伤害 +20%');
            }
            if (six) {
                line('天赋追击', '倍率 +25%');
            }
            break;
        case 1305:
            if (a.inductionTrace) {
                crit = 0.25;
                cd = 0.5;
                line('归纳 · 入场4层 / 满10层', '暴击 +25% · 暴伤 +50%');
            }
            else {
                notes.push('未确认归纳行迹，未计满层双暴。');
            }
            if (two && a.passiveLevel) {
                line('天赋追击 · 4个负面效果', '附伤 4 × 攻击20%');
            }
            if (four) {
                line('触发天赋', '能量 +15');
            }
            if (six) {
                line('短见额外触发1次', '追击增伤 +50%');
            }
            break;
        case 1112:
            line('被执行 · 2层', '追加攻击暴伤 +50%');
            if (two) {
                line('账账自主行动攻击后', '能量 +5');
            }
            if (four) {
                line('账账回合开始', '行动提前20%');
            }
            if (six) {
                line('强化账账 · 多攻击1次', '火抗穿透 +10%');
            }
            break;
        case 1015:
            line('同回合施放3次战技', '恢复2战技点');
            if (two) {
                pen = 0.2;
                line('终结技施加量子弱点', '量子抗性 −20% · 2回合');
            }
            if (four) {
                line('无限剑制', '终结技增伤 +150%');
            }
            if (six) {
                line('回路连接 · 最多3层', '战技无视20%防御');
                notes.push('回合开始恢复1个战技点。');
            }
            break;
        case 1504:
            vulnerability = 0.36;
            line('敌方生命 ≤50%', '易伤36% · 高于时24%');
            if (two) {
                line('婪酣上限18层', '强化追击返还35%消耗');
            }
            if (four) {
                const base = a.combat.atkBase;
                if (!(base > 0 && Number.isFinite(base))) {
                    return '缺少基础攻击力，无法计算不死途四魂。';
                }
                attack = base * 0.4;
                line('终结技后3回合', '攻击 +' + Math.round(attack));
            }
            if (six) {
                pen = 0.2;
                bonus = 1.2;
                line('饲饵存在 · 累计获得30层', '减抗20% · 增伤120%');
            }
            break;
    }
    function skill(s) {
        const t = s.slot === 't' && !s.additional, ult = s.slot === 'q', e = s.slot === 'e';
        let add = 0, amp = 0, pierce = 0, def = 0, scale = 1;
        if (id === 1002 && ult) {
            add = table.huntSlow?.[q] ?? 0;
        }
        if (id === 1220) {
            const end = table.huntFinal?.[q], max = s.rates[q];
            if (ult && end && max) {
                scale = ((max - end) * 1.25 + end * 1.5) / max;
            }
            if (six && (t || ult)) {
                pierce = 0.2;
            }
            if (six && t) {
                add = 140;
            }
        }
        if (id === 1223 && six && t) {
            add = 25;
        }
        if (id === 1305 && six && t) {
            amp = 0.5;
        }
        if (id === 1112 && six && s.ultRate) {
            pierce = 0.1;
        }
        if (id === 1015 && four && ult) {
            amp = 1.5;
        }
        if (id === 1015 && six && e) {
            def = 0.2;
        }
        return { add, amp, critical: 0, pierce, ignore: def, atk: 0, ratio: 1, life: 1, hits: undefined, truth: 0, scale, enemy: 0 };
    }
    return { title: '巡猎 · 星魂 ' + rank, extra: '按下列条件估算', lines, notes, skill, attack, bonus, crit, cd, pen, ignore, vulnerability };
}
function appendHuntSkills(skills, a, rank) {
    if (a.id === 1209) {
        skills.push({ slot: 't', title: '一魂 · 冻结附伤', bonus: 'ice_dmg', additional: true, soulOnly: true, rates: [60] });
    }
    if (a.id === 1305 && rank >= 2 && a.passiveLevel) {
        skills.push({ slot: 't', title: '二魂 · 四次附伤合计', bonus: 'imaginary_dmg', additional: true, soulOnly: true, rates: [80] });
    }
    if (a.id === 1015 && rank === 6) {
        const first = skills.find(s => s.slot === 'e' && s.selfBonus);
        if (first?.selfBonus) {
            skills.push({ ...first, title: '回路连接 · 3层', soulOnly: true, selfBonus: first.selfBonus.map(n => n * 3) });
        }
    }
}

export { appendHuntSkills, huntIds, huntState };
