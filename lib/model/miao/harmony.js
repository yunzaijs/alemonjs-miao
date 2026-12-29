function bowstrings(actor, spec) {
    if (!spec) {
        return;
    }
    const e = (actor.talent?.e ?? 0) - 1, q = (actor.talent?.q ?? 0) - 1;
    return { attack: spec.attack[e], rate: spec.rate[q], cd: spec.cd[q] };
}
function harmonyEffects(actor, columns, rank) {
    const result = [];
    const value = (index) => columns[index - 1][rank - 1];
    const add = (label, n, unit = '%') => result.push({ label, value: '+' + Number(n.toFixed(3)) + unit });
    const sparkle = actor.id === 1306;
    const name = actor.weapon?.name;
    switch (name) {
        case '齐颂':
            add('全队攻击力', value(1));
            break;
        case '轮契':
            add('自身回能 · 每回合一次', value(1), ' 点');
            break;
        case '调和':
            add('全队速度 · 首回合', value(1), ' 点');
            break;
        case '记忆中的模样':
            add('自身回能 · 攻击后', value(2), ' 点');
            break;
        case '与行星相会':
            add(sparkle ? '全队量子增伤' : '全队虚数增伤', value(1));
            break;
        case '舞！舞！舞！':
            add('全队行动提前', value(1));
            break;
        case '过往未来':
            add('下一名队友增伤 · 1 回合', value(1));
            break;
        case '镂月裁云之意':
            add('本次 · 全队攻击力', value(1));
            add('备选 · 全队暴伤', value(2));
            add('备选 · 全队回能效率', value(3));
            break;
        case '美梦小镇大冒险':
            add('全队普攻增伤', value(1));
            break;
        case '芳华待灼':
            add('同谐角色暴伤', value(2));
            break;
        case '追逐风的时候':
            add('全队击破增伤', value(1));
            break;
        case '为了明日的旅途':
            add('自身增伤 · 1 回合', value(2));
            break;
        case '永远的迷境饭':
            add('自身攻击力 · 3 层', value(2) * 3);
            break;
        case '但战斗还未结束':
            add('下一名队友增伤 · 1 回合', value(2));
            if (sparkle) {
                add('每两次对我方施放终结技', 1, ' 战技点');
            }
            break;
        case '镜中故我': {
            add('全队增伤 · 3 回合', value(2));
            add('每波全队回能', value(3), ' 点');
            const be = actor.combat?.break_dmg;
            result.push({ label: '终结技 · 击破特攻 ≥ 150%', value: be === undefined || !Number.isFinite(be) ? '未提供' : be >= 1.5 ? '+1 战技点' : '未达标' });
            break;
        }
        case '游戏尘寰':
            add('队友暴击率', value(2));
            add('队友暴击伤害', value(3));
            break;
        case '夜色流光溢彩':
            add('自身攻击力', value(2));
            add('全队增伤 · 1 回合', value(3));
            add('施放前 · 5 层歌咏回能效率', value(1) * 5);
            break;
        case '回到大地的飞行':
            add('自身单次回能', value(1), ' 点');
            add('指定队友增伤 · 3 层', value(2) * 3);
            add('每两次单体辅助', 1, ' 战技点');
            break;
        case '如果时间是一朵花':
            add('全队暴伤 · 2 回合', value(2));
            add('自身进场回能', 21, ' 点');
            break;
        case '金血铭刻的时代':
            if (sparkle) {
                add('指定队友战技增伤 · 3 回合', value(2));
            }
            else {
                add('终结技攻击后', 1, ' 战技点');
            }
            break;
    }
    return { effects: result, targetCd: name === '游戏尘寰' ? value(3) / 100 : name === '如果时间是一朵花' ? value(2) / 100 : 0 };
}

export { bowstrings, harmonyEffects };
