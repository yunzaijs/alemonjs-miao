import React from 'react';
import { Page, Face, Metrics, Section } from './CardKit.js';

function HealingCard({ data: { uid, avatar: a, report: r } }) {
    const amount = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '—');
    const first = r.base === 'def'
        ? ['防御力', amount(r.defense)]
        : r.base === 'hp'
            ? ['生命上限', amount(r.hp)]
            : r.base === 'atk'
                ? ['攻击力', amount(r.attack)]
                : ['治疗基础', '固定值'];
    const low = r.heals.some(x => x.low !== undefined);
    const cone = r.cone;
    return (React.createElement(Page, { game: 'sr', uid: uid, kind: 'damage', title: a.name + ' · 治疗量', tag: r.soul ? '星魂 ' + r.soul : r.enhanced ? '强化版' : '单次估算', meta: ['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · '), hero: React.createElement(Face, { src: a.icon, game: 'sr', name: a.name, star: a.rarity }) },
        React.createElement(Metrics, { items: [
                [first[0], first[1]],
                [cone ? '基础治疗加成' : '治疗量加成', Number((r.bonus * 100).toFixed(2)) + '%'],
                ['目标', '单人']
            ] }),
        cone && (React.createElement(Section, { title: cone.name, extra: '叠影 ' + cone.affix },
            React.createElement("div", { style: { borderLeft: '6px solid #c5a162', background: '#f4efe6', padding: '18px 20px', color: '#4e412d', fontSize: 20 } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 12 } },
                    React.createElement("b", { style: { flex: 1 } }, cone.label),
                    !!cone.slots && React.createElement("b", { style: { fontSize: 25, color: '#9a681c' } },
                        "\u6CBB\u7597 +",
                        Number((cone.bonus * 100).toFixed(2)),
                        "%")),
                r.effects.map(x => (React.createElement("div", { key: x.label, style: {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: 12,
                        marginTop: 12,
                        borderTop: '1px dashed #cfb990'
                    } },
                    React.createElement("span", null, x.label),
                    React.createElement("b", { style: { color: '#8e601b', fontSize: 24 } }, x.value)))),
                cone.record > 0 && React.createElement("div", { style: { marginTop: 14, fontSize: 18 } }, "\u5728\u6307\u4EE4\u540E\u52A0\u300C\u8BB0\u5F55\u6CBB\u75975000\u300D\u6307\u5B9A\u6570\u503C\uFF0C\u4E0D\u91CD\u590D\u8BA1\u7B97\u6CBB\u7597\u52A0\u6210\u3002"),
                r.extra.map(x => (React.createElement("div", { key: x.hp, style: { marginTop: 12, paddingTop: 12, borderTop: '1px solid #d9c9a9', display: 'flex', gap: 14 } },
                    React.createElement("span", { style: { flex: 1 } },
                        x.title,
                        " \u00B7 ",
                        r.base === 'def' ? '防御' : '生命',
                        " ",
                        amount(x.hp)),
                    React.createElement("b", { style: { color: '#216d61' } },
                        "+",
                        amount(x.value)),
                    x.low !== undefined && React.createElement("b", null,
                        "\u4F4E\u8840 +",
                        amount(x.low))))),
                cone.target && React.createElement("div", { style: { fontSize: 18, marginTop: 12 } }, "\u6307\u5B9A\u76EE\u6807\u65F6\uFF0C\u5728\u6307\u4EE4\u540E\u52A0\u300C\u76EE\u6807\u751F\u547D6500\u300D\u3002")))),
        React.createElement(Section, { title: '\u6280\u80FD\u6548\u679C', extra: low ? '常规 / 生命 ≤ 30%' : '群体技能按每人计算' },
            React.createElement("div", { style: { background: '#efefef', padding: 14, border: '2px dashed #c9c6c1' } }, r.heals.map((h, i) => (React.createElement("div", { key: h.title, style: {
                    display: 'flex',
                    alignItems: 'center',
                    background: '#fff',
                    borderLeft: '6px solid #ccb390',
                    padding: '18px 20px',
                    gap: 20,
                    marginTop: i ? 10 : 0
                } },
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("b", { style: { fontSize: 24 } }, h.title),
                    React.createElement("span", { style: { marginLeft: 12, fontSize: 18, color: '#80663f' } }, h.lv ? 'Lv.' + h.lv : a.id === 1222 ? '星魂' : '行迹'),
                    React.createElement("div", { style: { fontSize: 19, marginTop: 7, color: '#666976' } }, h.formula),
                    h.before !== undefined && (React.createElement("div", { style: { fontSize: 18, color: '#926a22', marginTop: 6 } },
                        "\u672A\u89E6\u53D1 ",
                        amount(h.before),
                        " \u00B7 \u63D0\u5347 +",
                        amount(h.value - h.before)))),
                React.createElement("b", { style: { fontSize: 32, color: h.stat === 'max' ? '#966720' : '#217565' } },
                    "+",
                    amount(h.value)),
                h.low !== undefined && React.createElement("b", { style: { fontSize: 32, color: '#996713', minWidth: 114, textAlign: 'right' } },
                    "+",
                    amount(h.low))))))),
        React.createElement(Section, { title: '\u8BA1\u7B97\u6761\u4EF6', extra: '\u516C\u5F00\u9762\u677F' },
            React.createElement("div", { style: { background: '#eff0f2', border: '2px dashed #c9c6c1', padding: '14px 20px', fontSize: 20, lineHeight: 1.65, color: '#343b46' } }, [...r.notes, cone ? '常驻属性沿用面板，仅加入上述光锥条件。未计受治疗加成和溢出。' : '未计目标受治疗加成、溢出及临时光锥效果。'].map(note => (React.createElement("div", { key: note },
                React.createElement("span", { style: { color: '#976820' } }, "\u2726 "),
                note)))))));
}

export { HealingCard as default };
