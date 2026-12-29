import React from 'react';
import { Page, Face, Metrics, Section } from './CardKit.js';

const pct = (n) => (n * 100).toFixed(1) + '%';
function DamageCard({ data: { uid, avatar: a, report: d, snapshot, inspection: detail } }) {
    const rail = d.game === 'sr', gold = rail ? '#a36b19' : '#916b42';
    const panel = {
        padding: '8px 18px',
        borderRadius: rail ? 3 : 15,
        border: rail ? '2px dashed #c3c5c8' : '4px double #dbccb6',
        background: rail ? '#f1f2f4' : '#f7f2ea',
        color: '#394557'
    };
    const max = Math.max(1, ...d.rows.map(x => x.expected));
    const labels = rail ? { a: '普攻', e: '战技', q: '终结技' } : { a: '普攻', e: '战技', q: '爆发' };
    return (React.createElement(Page, { game: d.game, uid: uid, title: a.name + ' · 伤害估算', tag: snapshot ?? (d.stance || (d.team ? '队伍模拟' : '静态面板')), kind: 'damage', meta: ['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · '), hero: React.createElement(Face, { src: a.icon, game: d.game, name: a.name, star: a.rarity }) },
        React.createElement(Metrics, { items: [
                ['攻击力', Math.floor(d.atk)],
                ['暴击率', pct(d.crit)],
                ['暴击伤害', pct(d.cd)]
            ] }),
        !!d.notes.length && (React.createElement(Section, { title: d.team ? '队伍模拟 · ' + d.team : '战斗状态', extra: rail ? '已击破目标' : !d.butterfly ? '单次命中' : d.stance.startsWith('低血') ? '生命值 49% · 开启战技' : '生命值高于 50%' },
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
        React.createElement(Section, { title: '\u6280\u80FD\u4F24\u5BB3', extra: d.rows.some(x => x.dot) ? '单个目标 · 仅直伤与追击计暴击' : '单个目标 · 按暴击率加权' },
            React.createElement("div", { style: panel }, d.rows.map((x, i) => {
                if (detail && detail.index !== i + 1) {
                    return null;
                }
                const total = d.totals.find(t => t.index === i + 1);
                const reference = d.coneMode ? x.baseline : x.solo;
                return (React.createElement("div", { key: i, style: { borderTop: i && !detail ? '1px solid #d8d4cd' : '', padding: '15px 0' } },
                    React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 13 } },
                        React.createElement("b", { style: { fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 } },
                            !snapshot && React.createElement(React.Fragment, null,
                                i + 1,
                                " \u00B7 "),
                            x.trigger ? '来源 · ' : '',
                            x.slot === 't' ? (x.dot ? '天赋' : '追击') : labels[x.slot],
                            " Lv.",
                            x.lv),
                        React.createElement("b", { style: { fontSize: 22, flex: 1 } }, x.title),
                        !x.dot && x.critDamage > d.cd && React.createElement("span", { style: { fontSize: 18, color: gold } },
                            "\u66B4\u4F24 ",
                            pct(x.critDamage)),
                        x.hitRate > d.crit && React.createElement("span", { style: { fontSize: 18, color: gold } },
                            "\u66B4\u51FB\u7387 ",
                            pct(x.hitRate)),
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
                            x.contributions ? '自身倍率' : '倍率',
                            " ",
                            x.ratio,
                            "%"),
                        d.reaction && React.createElement("span", null,
                            "\u65E0\u53CD\u5E94\u671F\u671B ",
                            x.baseline),
                        React.createElement("span", null,
                            x.contributions ? '自身增伤' : '增伤',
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
                    x.contributions && (React.createElement("div", { style: { display: 'flex', gap: 8, marginTop: 12 } }, x.contributions.map(a => (React.createElement("div", { key: a.name, style: { flex: 1, textAlign: 'center', background: '#ffffffbb', fontSize: 18, padding: '9px 4px', color: '#515663' } },
                        a.name,
                        React.createElement("b", { style: { display: 'block', fontSize: 22, color: gold } }, a.amount.toLocaleString('en-US'))))))),
                    total && !detail && (React.createElement("div", { style: {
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
                            total.expected.toLocaleString('en-US'))))));
            }))),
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
        React.createElement(Section, { title: '\u8BA1\u7B97\u6761\u4EF6', extra: '目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist) },
            React.createElement("div", { style: { ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 } },
                d.rows.some(x => x.effectiveDefense !== d.defense) ? '基础防御乘区 ' : '防御乘区 ',
                pct(d.defense),
                "\u3002",
                d.coneMode
                    ? '光锥条件为模拟假设。对照值含面板常驻属性，保留相同角色状态。'
                    : d.stance
                        ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。'
                        : rail
                            ? '已击破目标，未计天赋增幅。'
                            : '静态攻击力，未计附魔与战技转换。',
                d.team
                    ? rail
                        ? '队友使用各自等级和属性。合计按未取整值计算，不含自然结算。'
                        : '抗性乘区 ' + pct(d.resistFactor) + '。仅模拟所列队友效果，不计共鸣、附着频率或队友装备。'
                    : d.reaction
                        ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。'
                        : rail
                            ? '不计队友增益与击破伤害。'
                            : '不计命座追加等级、反应与队伍增益。'))));
}

export { DamageCard as default };
