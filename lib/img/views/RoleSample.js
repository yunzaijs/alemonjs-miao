import React from 'react';
import { Page, Face, Section } from './CardKit.js';

const count = (n) => (n === undefined ? '—' : n.toLocaleString('zh-CN'));
const pct = (n) => (n === undefined ? '—' : n > 0 && n < 0.01 ? '<0.01%' : Number(n.toFixed(2)) + '%');
function RoleSample({ data: d }) {
    return (React.createElement(Page, { title: d.name + ' · 社区统计', kind: 'role-sample', tag: '\u516C\u5F00\u6837\u672C', meta: '\u539F\u795E \u00B7 \u89D2\u8272\u4F7F\u7528\u60C5\u51B5', hero: React.createElement(Face, { name: d.name, src: d.face, star: d.star }), footer: '\u63D0\u74E6\u7279\u5C0F\u52A9\u624B \u00B7 \u975E\u5B98\u65B9\u6837\u672C\uFF0C\u4EC5\u4F9B\u53C2\u8003' },
        d.rows.map(({ sample: s, label }) => {
            const delta = s?.use_rate !== undefined && s.previous !== undefined ? Math.round((s.use_rate - s.previous) * 100) / 100 : undefined;
            return (React.createElement(Section, { key: label, title: label, extra: [s?.difficulty, s?.version].filter(Boolean).join(' · ') }, s ? (React.createElement("div", { className: 'paper', style: { padding: '19px 22px', color: '#404a5a' } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
                    React.createElement("div", null,
                        React.createElement("b", { style: { fontSize: 21 } }, "\u4F7F\u7528\u7387"),
                        React.createElement("div", { style: { color: '#946734', fontSize: 47, fontWeight: 800 } }, pct(s.use_rate))),
                    React.createElement("div", { style: { textAlign: 'right', fontSize: 19, lineHeight: 1.65 } },
                        React.createElement("div", null,
                            "\u4E0A\u671F ",
                            pct(s.previous)),
                        React.createElement("b", { style: { color: delta === undefined || delta === 0 ? '#7b7166' : delta > 0 ? '#25715d' : '#ae4843' } }, delta === undefined ? '暂无两期对比' : (delta > 0 ? '+' : '') + delta.toFixed(1) + ' 个百分点'))),
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', padding: '15px 0', background: '#ffffffb5', borderRadius: 9 } }, [
                    ['出场率', pct(s.appearance), '出场 ' + count(s.appearances)],
                    ['持有率', pct(s.own_rate), '持有 ' + count(s.owned)],
                    ['登场平均命座', s.collection === undefined ? '—' : s.collection.toFixed(1) + ' 命', '仅限登场角色']
                ].map(([k, v, sub], i) => (React.createElement("div", { key: k, style: { textAlign: 'center', borderLeft: i ? '1px solid #dacdb9' : 'none', fontSize: 19 } },
                    k,
                    React.createElement("div", { style: { fontSize: 30, fontWeight: 700, margin: '5px 0' } }, v),
                    React.createElement("span", { style: { color: '#837562', fontSize: 17 } }, sub))))),
                s.distribution && (React.createElement("div", { style: { marginTop: 18 } },
                    React.createElement("b", { style: { fontSize: 19 } }, "\u767B\u573A\u547D\u5EA7\u5206\u5E03"),
                    React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', gap: 6, marginTop: 10 } }, s.distribution.map((n, i) => (React.createElement("div", { key: i, style: { fontSize: 17 } },
                        React.createElement("b", { style: { color: '#87633d' } }, pct(n)),
                        React.createElement("div", { style: { height: 55, display: 'flex', alignItems: 'end', justifyContent: 'center', borderBottom: '1px solid #dfd2bf' } },
                            React.createElement("div", { style: {
                                    width: 26,
                                    height: n ? Math.max(2, n * 0.55) : 0,
                                    borderRadius: '4px 4px 0 0',
                                    background: 'linear-gradient(#c49a62,#e5c997)'
                                } })),
                        React.createElement("div", { style: { marginTop: 5 } },
                            i,
                            " \u547D"))))))),
                React.createElement("div", { style: { color: '#786b5b', fontSize: 17, marginTop: 15, display: 'flex', justifyContent: 'space-between' } },
                    React.createElement("span", null, s.update),
                    React.createElement("b", null,
                        "\u6709\u6548\u6837\u672C ",
                        count(s.sample))))) : (React.createElement("div", { className: 'paper', style: { padding: 24, fontSize: 21 } }, "\u6682\u65E0\u8BE5\u89D2\u8272\u7684\u6709\u6548\u6837\u672C"))));
        }),
        React.createElement(Section, { title: '\u7EDF\u8BA1\u53E3\u5F84' },
            React.createElement("div", { className: 'paper', style: { padding: '15px 22px', fontSize: 19, lineHeight: 1.7, color: '#574d40' } }, "\u4F7F\u7528\u7387\u548C\u6301\u6709\u7387\u91C7\u7528\u6765\u6E90\u516C\u5E03\u503C\u3002\u51FA\u573A\u7387\u6309\u51FA\u573A\u6570\u9664\u4EE5\u6709\u6548\u6837\u672C\u6570\u8BA1\u7B97\u3002\u4E24\u9879\u6311\u6218\u72EC\u7ACB\u7EDF\u8BA1\uFF0C\u5E73\u5747\u547D\u5EA7\u53EA\u8BA1\u767B\u573A\u89D2\u8272\u3002\u7F3A\u5931\u503C\u4EE5\u300C\u2014\u300D\u8868\u793A\u3002"))));
}

export { RoleSample as default };
