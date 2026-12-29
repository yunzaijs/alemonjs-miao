import React from 'react';
import { Page, Face, Metrics, Section } from './CardKit.js';

const pct = (n) => (n * 100).toFixed(1) + '%';
function DamageCard({ data: { uid, avatar: a, report: d, snapshot, inspection: detail, comparison, aidView } }) {
    const rail = d.game === 'sr', gold = rail ? '#a36b19' : '#916b42';
    const panel = {
        padding: '8px 18px',
        borderRadius: rail ? 3 : 15,
        border: rail ? '2px dashed #c3c5c8' : '4px double #dbccb6',
        background: rail ? '#f1f2f4' : '#f7f2ea',
        color: '#394557'
    };
    const protection = d.ice ?? d.dragon ?? d.matrix ?? d.debuff ?? d.destruction;
    const versions = comparison?.rows.filter((x, i) => (detail ? detail.index === i + 1 : x.base !== x.enhanced)) ?? [];
    const baseSupport = comparison?.enhanced ? comparison.otherSupport : d.support;
    const upgraded = comparison?.enhanced ? d.support : comparison?.otherSupport;
    const percent = (value) => (value === undefined ? '—' : '+' + Number((value * 100).toFixed(2)) + '%');
    const stats = d.burn ?? d.dance;
    const max = Math.max(1, ...d.rows.map(x => x.expected));
    const labels = rail ? { a: '普攻', e: '战技', q: '终结技' } : { a: '普攻', e: '战技', q: '爆发' };
    return (React.createElement(Page, { game: d.game, uid: uid, title: a.name +
            (aidView
                ? d.matrix
                    ? ' · 减伤与回复'
                    : d.dragon || d.shield || d.ice
                        ? ' · 护盾'
                        : ' · 辅助效果'
                : d.aid && !detail
                    ? ' · 辅助与伤害'
                    : d.matrix && !detail
                        ? ' · 穷观阵'
                        : (d.shield || d.dragon) && !detail
                            ? ' · 护盾与伤害'
                            : d.support || d.yukong
                                ? ' · 辅助与伤害'
                                : d.heals.length && !detail
                                    ? ' · 治疗与伤害'
                                    : ' · 伤害估算'), tag: snapshot ?? (d.stance || (d.team ? '队伍模拟' : '静态面板')), kind: 'damage', meta: ['Lv.' + a.level, d.stance.includes('星魂') ? '星魂 ' + a.cons : '', a.weapon?.name].filter(Boolean).join(' · '), hero: React.createElement(Face, { src: a.icon, game: d.game, name: a.name, star: a.rarity }) },
        React.createElement(Metrics, { items: [
                ...(d.hpOnly || d.rows.some(x => x.hpRatio) ? [['生命上限', Math.floor(d.hp)]] : []),
                ...(d.defOnly || d.shield ? [['防御力', Number(d.def.toFixed(2))]] : []),
                ...(a.id === 1511 ? [['欢愉基数', d.joyBase]] : []),
                ...(!d.hpOnly && !d.defOnly && a.id !== 1511 ? [['攻击力', Math.floor(d.atk)]] : []),
                ['暴击率', pct(d.crit)],
                ['暴击伤害', pct(d.cd)]
            ] }),
        d.shield && !detail && (React.createElement(Section, { title: '\u62A4\u76FE\u6548\u679C', extra: d.shield.bonus ? '套装护盾量 +' + Math.round(d.shield.bonus * 100) + '%' : '单个目标 · 未计套装加成' },
            React.createElement("div", { style: { ...panel, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px' } },
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("b", { style: { fontSize: 23 } },
                        d.shield.title,
                        " \u00B7 Lv.",
                        d.shield.lv),
                    React.createElement("div", { style: { fontSize: 19, marginTop: 6 } },
                        "\u9632\u5FA1 ",
                        d.shield.ratio,
                        "% + ",
                        d.shield.fixed)),
                [
                    ['单次护盾', d.shield.value],
                    ['叠加上限', d.shield.cap]
                ].map(([label, value]) => value !== undefined && (React.createElement("div", { key: label, style: { textAlign: 'right', minWidth: 110 } },
                    React.createElement("div", { style: { fontSize: 18 } }, label),
                    React.createElement("b", { style: { fontSize: 30, color: gold } }, value.toLocaleString()))))),
            d.shield.bingo && (React.createElement("div", { style: { ...panel, marginTop: 8, padding: '16px 22px' } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 14 } },
                    React.createElement("b", { style: { fontSize: 22, flex: 1 } }, "\u5BBE\u679C\uFF01 \u00B7 \u8FFD\u51FB\u8865\u76FE"),
                    React.createElement("span", { style: { fontSize: 19 } },
                        "\u6BCF\u4EBA ",
                        React.createElement("b", { style: { color: gold, fontSize: 25 } }, d.shield.bingo.each)),
                    React.createElement("span", { style: { fontSize: 19 } },
                        "\u6700\u4F4E\u76FE\u5408\u8BA1 ",
                        React.createElement("b", { style: { color: gold, fontSize: 25 } }, d.shield.bingo.lowest))),
                React.createElement("div", { style: { fontSize: 18, marginTop: 6 } }, "\u6BCF\u4EFD\u4E3A\u9632\u5FA1 7.2% + 96\uFF0C\u6700\u4F4E\u76FE\u76EE\u6807\u989D\u5916\u4E00\u4EFD\uFF0C\u53D7\u53E0\u52A0\u4E0A\u9650\u9650\u5236\u3002"))))),
        protection && !detail && protection.lines.length > 0 && (React.createElement(Section, { title: protection.title, extra: protection.extra },
            React.createElement("div", { style: { ...panel, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, padding: 16 } }, protection.lines.map((x, i) => (React.createElement("div", { key: x.label, style: {
                    gridColumn: i === protection.lines.length - 1 && i % 2 === 0 ? '1 / -1' : undefined,
                    background: '#fff',
                    padding: '14px 20px',
                    borderLeft: '5px solid #c1a575'
                } },
                React.createElement("div", { style: { fontSize: 21, color: '#514c48' } }, x.label),
                React.createElement("b", { style: { fontSize: 32, color: gold } }, x.value))))))),
        !!d.dragon?.attacks.length && !detail && (React.createElement(Section, { title: '\u540C\u888D\u9644\u4F24', extra: (d.comrade ? '指定攻击 ' : '假设攻击 ') + d.dragon.comrade + ' · 减伤前基础值' },
            React.createElement("div", { style: { ...panel, padding: '12px 22px' } }, d.dragon.attacks.map(x => (React.createElement("div", { key: x.label, style: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: 24 } },
                React.createElement("span", null, x.label),
                React.createElement("b", { style: { color: gold } }, x.value))))))),
        d.aid && !detail && (React.createElement(Section, { title: '\u8F85\u52A9\u6548\u679C', extra: '\u6309\u5F53\u524D\u6280\u80FD\u7B49\u7EA7' },
            React.createElement("div", { style: { ...panel, padding: '12px 18px' } }, d.aid.effects.map((effect, i) => (React.createElement("div", { key: effect.label, style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: i ? '1px dashed #c9c6bc' : 'none',
                    padding: '14px 12px',
                    fontSize: 23
                } },
                React.createElement("span", null, effect.label),
                React.createElement("b", { style: { fontSize: 28, color: gold } }, effect.value))))))),
        stats && (React.createElement(Section, { title: d.burn ? '完全燃烧' : (d.dance?.title ?? '超击破'), extra: !d.burn ? '击破特攻 · 条件结算' : d.burn.active ? (d.burn.next ? '下档门槛 ' + pct(d.burn.next) : '已达最高转化档') : '未确认自限装甲' },
            React.createElement("div", { style: { ...panel, padding: 14 } },
                React.createElement("div", { style: { display: 'flex', background: '#262425', color: 'white', borderRadius: 6, padding: '13px 0' } }, [
                    ['面板', pct(stats.effect)],
                    ...(d.burn
                        ? [
                            ['过载核心', percent(d.burn.core)],
                            ['偏时迸发', percent(d.burn.shift)]
                        ]
                        : d.dance?.bonus
                            ? [[d.dance.title === '共舞者' ? '六魂' : d.dance.title, percent(d.dance.bonus)]]
                            : []),
                    ...(stats.sets?.planar ? [['饰品', percent(stats.planar)]] : []),
                    ['击破特攻', pct(stats.total)]
                ].map(([label, value]) => (React.createElement("div", { key: label, style: { flex: 1, textAlign: 'center', fontSize: 18 } },
                    React.createElement("b", { style: { display: 'block', fontSize: 25, color: '#ffd481' } }, value),
                    label)))),
                stats.sets && (React.createElement("div", { style: { marginTop: 10, padding: '5px 14px', background: '#ffffffb0', fontSize: 19, lineHeight: 1.8 } },
                    stats.sets.planarName && (React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between' } },
                        React.createElement("span", null,
                            stats.sets.planarName,
                            " \u00B7 2 \u4EF6"),
                        React.createElement("b", { style: { color: gold } },
                            "\u51FB\u7834\u7279\u653B ",
                            percent(stats.planar)))),
                    stats.sets.cavalry && (React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between' } },
                        React.createElement("span", null, "\u8361\u9664\u8839\u707E\u7684\u94C1\u9A91 \u00B7 4 \u4EF6"),
                        React.createElement("b", { style: { color: gold } },
                            "\u8D85\u51FB\u7834\u65E0\u89C6\u9632\u5FA1 ",
                            stats.previousIgnore !== stats.ignore ? pct(stats.previousIgnore) + ' → ' : '',
                            pct(stats.ignore)))))),
                React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 20, marginTop: 12 } }, d.burn ? (React.createElement(React.Fragment, null,
                    React.createElement("span", null, d.burn.before !== stats.total ? '光锥生效前 ' + pct(d.burn.before) : '自限装甲'),
                    React.createElement("b", { style: { color: gold } },
                        "\u8D85\u51FB\u7834\u8F6C\u5316 ",
                        d.burn.previous !== d.burn.scale ? pct(d.burn.previous) + ' → ' : '',
                        pct(d.burn.scale)))) : (React.createElement(React.Fragment, null,
                    React.createElement("span", null,
                        d.dance?.title === '共舞者' ? '天赋追击 · ' : '',
                        "\u8D85\u51FB\u7834\u500D\u7387"),
                    React.createElement("b", { style: { color: gold } }, stats.scale === undefined ? '缺少天赋等级' : pct(stats.scale)))))))),
        d.weakness && d.weakness.rows.length > 0 && !detail && (React.createElement(Section, { title: '\u5F31\u70B9\u51FB\u7834', extra: '\u4E0D\u66B4\u51FB \u00B7 \u4E0E\u76F4\u4F24\u5206\u5217' },
            React.createElement("div", { style: { ...panel, padding: '14px 18px' } },
                React.createElement("div", { style: {
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#242328',
                        padding: '12px 18px',
                        borderRadius: 6,
                        color: 'white',
                        fontSize: 20
                    } },
                    React.createElement("span", null,
                        "\u51FB\u7834\u7279\u653B ",
                        React.createElement("b", { style: { color: '#ffd481' } }, pct(d.weakness.total))),
                    React.createElement("span", null,
                        d.weakness.sets?.planarName ?? '饰品条件',
                        " ",
                        percent(d.weakness.planar)),
                    d.weakness.sets?.cavalry && React.createElement("span", null,
                        "\u94C1\u9A91\u65E0\u89C6\u9632\u5FA1 ",
                        pct(d.weakness.ignore))),
                React.createElement("div", { style: {
                        display: 'grid',
                        gridTemplateColumns: '1.5fr repeat(' + d.weakness.targets.length + ', 1fr)',
                        gap: '1px',
                        marginTop: 12,
                        fontSize: 20,
                        textAlign: 'center'
                    } },
                    ['伤害来源', ...d.weakness.targets.map(n => '韧性 ' + n)].map(t => (React.createElement("b", { key: t, style: { padding: 10, color: '#75624e' } }, t))),
                    d.weakness.rows.map((r, index) => (React.createElement(React.Fragment, { key: r.label },
                        React.createElement("span", { style: { background: 'white', padding: '14px 0' } }, r.label),
                        r.amounts.map((v, i) => (React.createElement("b", { key: i, style: { background: 'white', padding: '14px 0', color: gold } },
                            v.toLocaleString('en-US'),
                            d.weakBase && v !== d.weakBase.rows[index]?.amounts[i] && (React.createElement("small", { style: { display: 'block', marginTop: 4, fontWeight: 400, color: '#6f655e' } },
                                "\u539F ",
                                d.weakBase.rows[index]?.amounts[i].toLocaleString('en-US'))))))))),
                    d.weakTotals && (React.createElement(React.Fragment, null,
                        React.createElement("b", { style: { padding: '14px 0' } }, a.id === 1301 ? '含强化普攻直伤期望' : '含终结技直伤期望'),
                        d.weakTotals.map((total, i) => (React.createElement("b", { key: i, style: { padding: '14px 0' } }, total.toLocaleString('en-US'))))))),
                React.createElement("div", { style: { fontSize: 17, marginTop: 12, color: '#686561' } },
                    "\u6309\u654C\u65B9\u97E7\u6027\u4E0A\u9650\u5206\u522B\u4F30\u7B97\uFF0C1 \u5355\u4F4D\u4E3A\u6807\u51C6\u666E\u653B\u524A\u97E7\u91CF\u3002\u5404\u5217\u4E0D\u76F8\u52A0\u3002",
                    a.id === 1317 && a.studyTraces?.includes('海鸣') ? '海鸣只取实际削韧量，不随韧性上限变化。' : '')))),
        versions.length > 0 && comparison && (React.createElement(Section, { title: '\u7248\u672C\u5BF9\u7167', extra: d.heals.length ? '同一面板 · 单次回复' : '同一面板 · 单次期望' },
            React.createElement("div", { style: { ...panel, padding: '12px 18px' } }, [
                ['技能', '基础版', '强化版', '变化'],
                ...versions.map(x => [
                    x.title,
                    x.base?.toLocaleString('en-US') ?? '—',
                    x.enhanced?.toLocaleString('en-US') ?? '—',
                    x.enhanced === undefined
                        ? '仅基础'
                        : x.base === undefined
                            ? '新增'
                            : x.base === 0
                                ? '—'
                                : (x.enhanced >= x.base ? '+' : '') + pct(x.enhanced / x.base - 1)
                ])
            ].map((row, i) => (React.createElement("div", { key: i, style: {
                    display: 'grid',
                    gridTemplateColumns: '2.2fr 1fr 1fr 1fr',
                    fontSize: i ? 21 : 18,
                    color: i ? '#29282b' : '#69645e',
                    borderTop: i ? '1px solid #dedbd6' : 'none',
                    lineHeight: 1.9
                } }, row.map((value, j) => (React.createElement("span", { key: j, style: {
                    textAlign: j ? 'right' : 'left',
                    fontWeight: j === 3 || j === (comparison.enhanced ? 2 : 1) ? 700 : 400,
                    color: j === 3 ? gold : undefined
                } }, value))))))))),
        d.yukong && !detail && (React.createElement(Section, { title: '\u9E23\u5F26\u53F7\u4EE4', extra: '\u6301\u6709 2 \u5C42 \u00B7 \u5168\u961F\u751F\u6548' },
            React.createElement("div", { style: { ...panel, padding: '16px 22px' } },
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', textAlign: 'center' } }, [
                    ['战技 · 攻击力', percent(d.yukong.attack)],
                    ['终结技 · 暴击率', percent(d.yukong.rate)],
                    ['终结技 · 暴击伤害', percent(d.yukong.cd)]
                ].map(([label, value]) => (React.createElement("div", { key: label },
                    React.createElement("div", { style: { fontSize: 20 } }, label),
                    React.createElement("b", { style: { color: gold, fontSize: 32 } }, value))))),
                React.createElement("div", { style: { fontSize: 18, color: '#626b77', marginTop: 14 } }, "\u65BD\u653E\u7EC8\u7ED3\u6280\u65F6\u9700\u6301\u6709\u53F7\u4EE4\u3002\u6211\u65B9\u56DE\u5408\u7ED3\u675F\u6D88\u8017 1 \u5C42\uFF0C\u9A6D\u7A7A\u65BD\u653E\u6218\u6280\u5F53\u56DE\u5408\u9664\u5916\u3002")))),
        d.support && baseSupport && upgraded && (React.createElement(Section, { title: '\u8F85\u52A9\u6548\u679C', extra: '\u6309\u5929\u8D4B\u6EE1\u5C42\u4F30\u7B97' },
            React.createElement("div", { style: { ...panel, padding: '12px 18px' } }, [
                ['技能', '基础版', '强化版'],
                ['梦游鱼 · 暴伤', percent(baseSupport.crit) + ' / 1 回合', percent(upgraded.crit) + ' / 2 回合'],
                ['队友行动提前', '50%', '50%'],
                ['天赋满层', baseSupport.stacks + ' 层 · ' + baseSupport.label, upgraded.stacks + ' 层 · ' + upgraded.label],
                ['常态', percent(baseSupport.normal), percent(upgraded.normal)],
                ['谜诡期间', percent(baseSupport.ult), percent(upgraded.ult)],
                ['终结技回复', baseSupport.points ? baseSupport.points + ' 战技点' : '—', upgraded.points ? upgraded.points + ' 战技点' : '—']
            ].map((row, i) => (React.createElement("div", { key: i, style: { display: 'grid', gridTemplateColumns: '1fr 1.3fr 1.3fr', lineHeight: 2, fontSize: 21, borderTop: i ? '1px solid #dad8d5' : 'none' } }, row.map((label, j) => (React.createElement("span", { key: j, style: {
                    fontWeight: j === (comparison?.enhanced ? 2 : 1) ? 700 : 400,
                    color: j === (comparison?.enhanced ? 2 : 1) ? gold : undefined,
                    textAlign: j ? 'right' : 'left'
                } }, label))))))))),
        (!!d.harmony?.length || !!d.elation?.length) && !detail && (React.createElement(Section, { title: d.elation ? '欢愉技测算' : '同谐光锥', extra: a.weapon ? a.weapon.name + ' · 叠影 ' + a.weapon.affix : '' },
            React.createElement("div", { style: { ...panel, padding: '8px 22px' } }, (d.elation ?? d.harmony ?? []).map((effect, i) => (React.createElement("div", { key: effect.label, style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: i ? '1px dashed #c9c6bc' : 'none',
                    padding: '11px 0',
                    fontSize: 22
                } },
                React.createElement("span", null, effect.label),
                React.createElement("b", { style: { fontSize: 26, color: gold } }, effect.value))))))),
        !!d.coneEffects.length && !detail && (React.createElement(Section, { title: '\u5149\u9525\u6548\u679C', extra: a.weapon?.name },
            React.createElement("div", { style: { ...panel, display: 'flex', justifyContent: 'space-between', padding: '18px 22px' } }, d.coneEffects.map(x => (React.createElement("span", { key: x.label },
                x.label,
                " ",
                React.createElement("b", { style: { color: gold, fontSize: 26 } }, x.value))))))),
        d.heals.length > 0 && !detail && (React.createElement(Section, { title: '\u6CBB\u7597\u6548\u679C', extra: '\u5355\u4E2A\u76EE\u6807 \u00B7 \u6BCF\u6B21\u56DE\u590D' },
            React.createElement("div", { style: { ...panel, padding: '10px 18px' } }, d.heals.map((h, i) => (React.createElement("div", { key: h.title, style: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderTop: i ? '1px solid #d6d5d4' : '' } },
                React.createElement("b", { style: { fontSize: 21 } }, h.title),
                React.createElement("span", { style: { fontSize: 18, color: gold } }, h.lv ? 'Lv.' + h.lv : a.id === 1222 ? '星魂' : '行迹'),
                React.createElement("span", { style: { flex: 1, fontSize: 19 } }, h.formula),
                React.createElement("b", { style: { color: '#237366', fontSize: 28 } },
                    "+",
                    h.value.toLocaleString('en-US')))))))),
        !!d.notes.length && (React.createElement(Section, { title: d.team ? '队伍模拟 · ' + d.team : '战斗状态', extra: aidView
                ? protection || d.shield
                    ? '技能条件'
                    : '未计星魂'
                : a.id === 1214
                    ? '按技能区分目标韧性'
                    : rail
                        ? '已击破目标'
                        : !d.butterfly
                            ? '单次命中'
                            : d.stance.startsWith('低血')
                                ? '生命值 49% · 开启战技'
                                : '生命值高于 50%' },
            React.createElement("div", { style: { ...panel, fontSize: 20, lineHeight: 1.8, padding: 16 } },
                d.ampTotals && (React.createElement("div", { style: { display: 'flex', background: '#272627', color: 'white', borderRadius: 7, padding: '10px 0', marginBottom: 12 } }, [
                    ['普通直伤', d.ampTotals.direct],
                    ['终结技直伤', d.ampTotals.ultimate],
                    ['持续与引爆', d.ampTotals.dot]
                ].map(([label, value]) => (React.createElement("div", { key: label, style: { flex: 1, textAlign: 'center', borderRight: '1px solid #ffffff30' } },
                    React.createElement("b", { style: { display: 'block', fontSize: 26, color: '#ffcf77', lineHeight: 1.2 } },
                        "+",
                        pct(value)),
                    label,
                    "\u6613\u4F24"))))),
                d.allies?.length > 0 && (React.createElement("div", { style: { background: '#ffffffcc', padding: '6px 14px', marginBottom: 10 } },
                    React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', fontSize: 18, color: '#766448', textAlign: 'right' } },
                        React.createElement("b", { style: { textAlign: 'left' } }, "\u72B6\u6001\u6765\u6E90"),
                        React.createElement("span", null, "\u653B\u51FB\u529B"),
                        React.createElement("span", null, "\u5F15\u7206\u57FA\u6570")),
                    d.allies.map(a => (React.createElement("div", { key: a.label, style: { borderTop: '1px solid #ddd', padding: '5px 0' } },
                        React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', textAlign: 'right', fontWeight: 700 } },
                            React.createElement("span", { style: { textAlign: 'left' } },
                                a.label,
                                " \u00B7 Lv.",
                                a.level),
                            React.createElement("span", null, Math.round(a.atk)),
                            React.createElement("span", { style: { color: gold } }, Math.round(a.value))),
                        a.amp && React.createElement("div", { style: { fontSize: 18, lineHeight: 1.5, color: '#645133' } }, a.amp.label)))))),
                d.notes.map(note => (React.createElement("div", { key: note },
                    React.createElement("span", { style: { color: gold } }, "\u2726 "),
                    note)))))),
        !aidView && d.rows.length > 0 && (React.createElement(Section, { title: '\u6280\u80FD\u4F24\u5BB3', extra: d.rows.some(x => x.dot) ? '单个目标 · 仅直伤与追击计暴击' : '单个目标 · 按暴击率加权' },
            React.createElement("div", { style: panel }, d.rows.map((x, i) => {
                if (detail && detail.index !== i + 1) {
                    return null;
                }
                const totals = d.totals.filter(t => t.index === i + 1);
                const reference = d.coneMode ? x.baseline : x.solo;
                return (React.createElement("div", { key: i, style: { borderTop: i && !detail ? '1px solid #d8d4cd' : '', padding: '15px 0' } },
                    React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 13 } },
                        React.createElement("b", { style: { fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 } },
                            !snapshot && React.createElement(React.Fragment, null,
                                i + 1,
                                " \u00B7 "),
                            x.trigger ? '来源 · ' : '',
                            x.soulOnly && x.slot === 't'
                                ? '附加伤害'
                                : (x.slot === 't' ? (a.id === 1512 ? '忆灵技' : a.id === 1510 ? '助战技' : x.dot || x.additional ? '天赋' : '追击') : labels[x.slot]) +
                                    ' Lv.' +
                                    x.lv),
                        React.createElement("b", { style: { fontSize: 22, flex: 1 } }, x.title),
                        !x.dot && (x.critDamage > d.cd || x.hitRate > d.crit) && (React.createElement("span", { style: { fontSize: 17, color: gold, whiteSpace: 'nowrap' } },
                            x.hitRate > d.crit ? '暴击 ' + Number((x.hitRate * 100).toFixed(1)) + '% ' : '',
                            x.critDamage > d.cd ? '暴伤 ' + Number((x.critDamage * 100).toFixed(1)) + '%' : '')),
                        React.createElement("span", { style: { fontSize: 18 } }, "\u671F\u671B"),
                        React.createElement("b", { style: { fontSize: 29, color: gold } }, x.expected.toLocaleString('en-US'))),
                    (d.team || d.coneMode) && (React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', marginTop: 8, color: gold, fontSize: 20 } },
                        React.createElement("span", null,
                            d.coneMode ? '未计光锥增益' : '无队友期望',
                            " ",
                            reference.toLocaleString('en-US')),
                        x.expected === reference ? (React.createElement("b", null, "\u671F\u671B\u4E0D\u53D8")) : (React.createElement("b", null,
                            "\u63D0\u5347 ",
                            (x.expected - reference).toLocaleString('en-US'),
                            reference > 0 ? ' · +' + pct((x.expected - reference) / reference) : '')))),
                    React.createElement("div", { style: { background: '#dddbd7', height: 7, borderRadius: 5, margin: '10px 0' } },
                        React.createElement("div", { style: { height: 7, borderRadius: 5, width: (x.expected / max) * 100 + '%', background: rail ? '#efb54c' : '#c49e6d' } })),
                    React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 14, rowGap: 7, fontSize: 19, color: '#626b77' } },
                        React.createElement("span", null,
                            !!x.defExtra && React.createElement("b", null,
                                "\u5149\u9525\u57FA\u7840\u4F24\u5BB3 +",
                                Math.round(x.defExtra),
                                " \u00B7 "),
                            x.defRatio
                                ? '攻击 ' + x.atkRatio + '% + 防御 ' + x.defRatio + '%'
                                : d.defOnly
                                    ? '防御 ' + x.ratio + '%'
                                    : x.hpRatio
                                        ? (x.atkRatio ? '攻击 ' + x.atkRatio + '% + ' : '') + '生命 ' + x.hpRatio + '%'
                                        : (x.contributions ? '自身倍率 ' : '倍率 ') + x.ratio + '%'),
                        d.reaction && React.createElement("span", null,
                            "\u65E0\u53CD\u5E94\u671F\u671B ",
                            x.baseline),
                        React.createElement("span", null,
                            a.id === 1511 ? '欢愉度' : x.contributions ? '自身增伤' : '增伤',
                            " ",
                            pct(x.bonus)),
                        x.vulnerability > 0 && React.createElement("span", null,
                            "\u6613\u4F24 ",
                            pct(x.vulnerability)),
                        x.effectiveDefense !== d.defense && React.createElement("span", null,
                            "\u9632\u5FA1\u4E58\u533A ",
                            pct(x.effectiveDefense)),
                        x.dot ? (React.createElement(React.Fragment, null,
                            x.trigger && React.createElement("span", null, x.trigger),
                            React.createElement("b", { style: { color: gold } }, "\u4E0D\u66B4\u51FB"))) : (React.createElement(React.Fragment, null,
                            React.createElement("span", null,
                                "\u672A\u66B4\u51FB ",
                                x.normal),
                            React.createElement("span", null,
                                "\u66B4\u51FB ",
                                x.critical)))),
                    x.trueDamage !== undefined && (React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', background: '#fff9', padding: '9px 14px', fontSize: 19, marginTop: 9 } },
                        React.createElement("span", null, a.id === 1408 ? '六魂真伤 · 已计入期望' : '记录真伤 · 不暴击'),
                        React.createElement("b", { style: { color: gold } }, x.trueDamage.toLocaleString('en-US')))),
                    x.superBreak !== undefined && (React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', background: '#fff9', padding: '9px 14px', fontSize: 19, marginTop: 9 } },
                        React.createElement("span", null,
                            "\u76F4\u4F24\u671F\u671B ",
                            React.createElement("b", null, (x.expected - x.superBreak).toLocaleString('en-US'))),
                        React.createElement("span", null,
                            "\u8D85\u51FB\u7834 \u00B7 \u4E0D\u66B4\u51FB ",
                            React.createElement("b", { style: { color: gold } }, x.superBreak.toLocaleString('en-US'))))),
                    x.contributions && (React.createElement("div", { style: { display: 'flex', gap: 8, marginTop: 12 } }, x.contributions.map(a => (React.createElement("div", { key: a.name, style: { flex: 1, textAlign: 'center', background: '#ffffffbb', fontSize: 18, padding: '9px 4px', color: '#515663' } },
                        a.name,
                        React.createElement("b", { style: { display: 'block', fontSize: 22, color: gold } }, a.amount.toLocaleString('en-US'))))))),
                    !detail &&
                        totals.map(total => (React.createElement("div", { key: total.title, style: {
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginTop: 12,
                                background: '#fff9ea',
                                padding: '10px 14px',
                                color: '#82561e',
                                fontSize: 20
                            } },
                            React.createElement("span", null, total.title),
                            React.createElement("b", null,
                                "\u671F\u671B ",
                                total.expected.toLocaleString('en-US')))))));
            })))),
        detail && (React.createElement(Section, { title: '\u8BCD\u6761\u66FF\u6362', extra: '第 ' + detail.index + ' 项 · ' + detail.skill.title },
            React.createElement("div", { style: { ...panel, padding: 18 } },
                React.createElement("div", { style: {
                        display: 'grid',
                        gridTemplateColumns: 'repeat(' + (detail.attrs.length + 1) + ',minmax(0,1fr))',
                        textAlign: 'center',
                        alignItems: 'stretch',
                        gap: 5,
                        fontSize: 19
                    } },
                    React.createElement("b", { style: { alignSelf: 'center', color: gold } }, "\u51CF \u2193 \u52A0 \u2192"),
                    detail.attrs.map(x => (React.createElement("b", { key: x.key },
                        x.label,
                        React.createElement("div", { style: { fontSize: 16, color: '#646974' } },
                            "+",
                            Number(x.step.toFixed(4)),
                            x.flat ? '' : '%')))),
                    detail.matrix.map((row, i) => (React.createElement(React.Fragment, { key: detail.attrs[i].key },
                        React.createElement("b", { style: { alignSelf: 'center' } }, detail.attrs[i].label),
                        row.map((cell, j) => {
                            const delta = cell?.delta ?? 0;
                            const best = detail.best && detail.best.delta === delta;
                            return (React.createElement("div", { key: j, style: { background: best ? '#f7e2b2' : cell ? '#ffffffbc' : '#00000005', padding: '9px 0', borderRadius: 4, lineHeight: 1.3 } }, cell ? (React.createElement(React.Fragment, null,
                                React.createElement("b", null, cell.expected.toLocaleString('en-US')),
                                React.createElement("div", { style: { fontSize: 17, color: delta > 0 ? '#267456' : delta < 0 ? '#ae4843' : '#717885' } },
                                    delta > 0 ? '+' : '',
                                    delta.toLocaleString('en-US')))) : (React.createElement("span", { style: { lineHeight: '46px', color: '#969696' } }, "\u2014"))));
                        }))))),
                React.createElement("div", { style: { marginTop: 15, fontWeight: 700, fontSize: 21, color: gold } },
                    detail.best ? '最高收益 · ' : '',
                    detail.summary),
                React.createElement("div", { style: { marginTop: 6, fontSize: 17, lineHeight: 1.6 } }, "\u6BCF\u884C\u51CF\u4E00\u6863\uFF0C\u6BCF\u5217\u52A0\u4E00\u6863\u3002\u4E0A\u65B9\u4E3A\u66FF\u6362\u540E\u671F\u671B\uFF0C\u4E0B\u65B9\u4E3A\u53D8\u5316\u91CF\u3002\u6309\u6700\u9AD8\u6863\u8BCD\u6761\u4F30\u7B97\uFF0C\u4E0D\u6821\u9A8C\u5B9E\u9645\u88C5\u5907\u80FD\u5426\u66FF\u6362\u3002")))),
        !aidView && (React.createElement(Section, { title: '\u8BA1\u7B97\u6761\u4EF6', extra: '目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist) + (d.debuff?.ultPen ? ' · 终结技期间 ' + pct(d.resist - d.debuff.ultPen) : '') },
            React.createElement("div", { style: { ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 } },
                d.rows.some(x => x.effectiveDefense !== d.defense) ? '基础防御乘区 ' : '防御乘区 ',
                pct(d.defense),
                "\u3002",
                d.coneMode
                    ? '光锥条件为模拟假设。对照值含面板常驻属性，保留相同角色状态。'
                    : d.stance
                        ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。'
                        : rail
                            ? a.id === 1214
                                ? '满削韧与已击破两种情形分列。'
                                : '已击破目标，仅计上方列出的战斗增益。'
                            : '静态攻击力，未计附魔与战技转换。',
                d.team
                    ? rail
                        ? '队友使用各自等级和属性。合计按未取整值计算，不含自然结算。'
                        : '抗性乘区 ' + pct(d.resistFactor) + '。仅模拟所列队友效果，不计共鸣、附着频率或队友装备。'
                    : d.reaction
                        ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。'
                        : rail
                            ? d.weakness
                                ? '直伤不含击破，合计行另列。'
                                : '不计队友增益与击破伤害。'
                            : '不计命座追加等级、反应与队伍增益。')))));
}

export { DamageCard as default };
