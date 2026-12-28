import React from 'react';
import { Page, Face, Metrics, Section } from './CardKit.js';

const pct = (n) => (n * 100).toFixed(1) + '%';
function DamageCard({ data: { uid, avatar: a, report: d } }) {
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
    return (React.createElement(Page, { game: d.game, uid: uid, title: a.name + ' · 伤害估算', tag: d.stance || '静态面板', kind: 'damage', meta: ['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · '), hero: React.createElement(Face, { src: a.icon, game: d.game, name: a.name, star: a.rarity }) },
        React.createElement(Metrics, { items: [
                ['攻击力', Math.floor(d.atk)],
                ['暴击率', pct(d.crit)],
                ['暴击伤害', pct(d.cd)]
            ] }),
        !!d.notes.length && (React.createElement(Section, { title: '\u6218\u6597\u72B6\u6001', extra: rail ? '已击破目标' : !d.butterfly ? '单次元素命中' : d.stance.startsWith('低血') ? '生命值 49% · 开启战技' : '生命值高于 50%' },
            React.createElement("div", { style: { ...panel, fontSize: 20, lineHeight: 1.8, padding: 16 } }, d.notes.map(note => (React.createElement("div", { key: note },
                React.createElement("span", { style: { color: gold } }, "\u2726 "),
                note)))))),
        React.createElement(Section, { title: '\u6280\u80FD\u4F24\u5BB3', extra: '\u5355\u4E2A\u76EE\u6807 \u00B7 \u6309\u66B4\u51FB\u7387\u52A0\u6743' },
            React.createElement("div", { style: panel }, d.rows.map((x, i) => (React.createElement("div", { key: i, style: { borderTop: i ? '1px solid #d8d4cd' : '', padding: '15px 0' } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 13 } },
                    React.createElement("b", { style: { fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 } },
                        labels[x.slot],
                        " Lv.",
                        x.lv),
                    React.createElement("b", { style: { fontSize: 22, flex: 1 } }, x.title),
                    React.createElement("span", { style: { fontSize: 18 } }, "\u671F\u671B"),
                    React.createElement("b", { style: { fontSize: 29, color: gold } }, x.expected.toLocaleString('en-US'))),
                React.createElement("div", { style: { background: '#dddbd7', height: 7, borderRadius: 5, margin: '10px 0' } },
                    React.createElement("div", { style: { height: 7, borderRadius: 5, width: (x.expected / max) * 100 + '%', background: rail ? '#efb54c' : '#c49e6d' } })),
                React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 19, color: '#626b77' } },
                    React.createElement("span", null,
                        "\u500D\u7387 ",
                        x.ratio,
                        "%"),
                    d.reaction && React.createElement("span", null,
                        "\u65E0\u53CD\u5E94\u671F\u671B ",
                        x.baseline),
                    React.createElement("span", null,
                        "\u589E\u4F24 ",
                        pct(x.bonus)),
                    React.createElement("span", null,
                        "\u672A\u66B4\u51FB ",
                        x.normal),
                    React.createElement("span", null,
                        "\u66B4\u51FB ",
                        x.critical))))))),
        React.createElement(Section, { title: '\u8BA1\u7B97\u6761\u4EF6', extra: '目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist) },
            React.createElement("div", { style: { ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 } },
                "\u9632\u5FA1\u4E58\u533A ",
                pct(d.defense),
                "\u3002",
                d.stance ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。' : rail ? '已击破目标，未计天赋增幅。' : '静态攻击力，未计附魔与战技转换。',
                d.reaction ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。' : rail ? '不计队友增益与击破伤害。' : '不计命座追加等级、反应与队伍增益。'))));
}

export { DamageCard as default };
