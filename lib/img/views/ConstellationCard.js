import React from 'react';
import { Page, Section, Face } from './CardKit.js';

function ConstellationCard({ data: d }) {
    const columns = { display: 'grid', gridTemplateColumns: '205px repeat(7,1fr)', alignItems: 'center', textAlign: 'center' };
    return (React.createElement(Page, { kind: 'constellations', title: d.title, tag: '\u793E\u533A\u7EDF\u8BA1 \u00B7 \u89D2\u8272\u7EC3\u5EA6', meta: [d.version, d.update].filter(Boolean).join(' · '), footer: 'Lelaer \u793E\u533A\u6837\u672C \u00B7 \u767E\u5206\u6BD4\u7ECF\u56DB\u820D\u4E94\u5165' },
        React.createElement(Section, { title: d.index < 0 ? '按平均命座排序' : '恰好 ' + d.index + ' 命的样本占比', extra: d.label },
            React.createElement("div", { style: { background: '#f5efe6', borderRadius: 16, border: '2px solid #e3d8c4', overflow: 'hidden' } },
                React.createElement("div", { style: { ...columns, background: '#424e65', color: '#fff8ea', padding: '14px 4px', fontSize: 18 } },
                    React.createElement("b", { style: { color: '#fff8ea' } }, "\u89D2\u8272 / \u6837\u672C\u6570"),
                    Array.from({ length: 7 }, (_, n) => (React.createElement("b", { key: n, style: { color: n === d.index ? '#ffdb86' : '#fff8ea' } },
                        n,
                        " \u547D")))),
                d.list.map((r, i) => (React.createElement("div", { key: r.name, style: { ...columns, background: i % 2 ? '#fffcf7' : 'transparent', padding: '10px 4px' } },
                    React.createElement("div", { style: { display: 'flex', alignItems: 'center', textAlign: 'left', gap: 9, paddingLeft: 8 } },
                        React.createElement(Face, { name: r.name, src: r.faceImg, star: r.star }),
                        React.createElement("div", null,
                            React.createElement("b", { style: { fontSize: r.name.length > 5 ? 16 : 20, color: '#36435b' } }, r.name),
                            React.createElement("div", { style: { fontSize: 16, color: '#886744' } }, r.count.toLocaleString('zh-CN')))),
                    r.rates.map((v, n) => {
                        const focus = d.index === n || (d.index < 0 && v === Math.max(...r.rates));
                        return (React.createElement("div", { key: n, style: {
                                fontSize: 18,
                                fontWeight: focus ? 800 : 500,
                                padding: '11px 0',
                                color: focus ? '#fff' : '#434e62',
                                borderRadius: 8,
                                background: focus ? '#8c6438' : 'rgba(196,157,93,' + v / 180 + ')'
                            } },
                            v,
                            React.createElement("span", { style: { fontSize: 13 } }, "%")));
                    }))))))));
}

export { ConstellationCard as default };
