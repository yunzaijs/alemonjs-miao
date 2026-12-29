import React from 'react';
import { Page, Section } from './CardKit.js';

function QuizRank({ data: d, game }) {
    const rail = game === 'sr', gold = rail ? '#ffc758' : '#dfc395', ink = rail ? '#222226' : '#374359';
    return (React.createElement(Page, { game: game, kind: 'trivia', title: '\u731C\u89D2\u8272\u6392\u540D', tag: d.period + '榜', meta: d.range + ' · 北京时间' },
        React.createElement("div", { style: { background: ink, color: 'white', borderRadius: rail ? 4 : 18, padding: '25px 10px', display: 'flex', textAlign: 'center' } }, [
            [d.rank || '—', '我的名次'],
            [d.score, '我的积分'],
            [d.count, '得分人数']
        ].map(([v, k], i) => (React.createElement("div", { key: k, style: { flex: 1, borderLeft: i ? '1px solid #ffffff40' : '' } },
            React.createElement("b", { style: { display: 'block', fontSize: 40, color: i === 1 ? gold : 'white' } }, v),
            React.createElement("span", { style: { fontSize: 21, color: '#e3e4e9' } }, k))))),
        React.createElement(Section, { title: '\u672C\u7FA4\u79EF\u5206\u699C', extra: '\u524D 10 \u4F4D \u00B7 \u540C\u5206\u5E76\u5217' },
            React.createElement("div", { style: {
                    background: rail ? '#efeff1' : '#f6f1e9',
                    border: rail ? '2px dashed #c6c6ca' : '4px double #dccbad',
                    borderRadius: rail ? 4 : 16,
                    padding: 16,
                    color: ink
                } },
                !d.count && React.createElement("div", { style: { padding: '40px 0', textAlign: 'center', fontSize: 25 } }, "\u672C\u671F\u8FD8\u6CA1\u6709\u4EBA\u5F97\u5206\uFF0C\u7B54\u5BF9\u9996\u9898\u5373\u53EF\u4E0A\u699C"),
                d.rows.map((r, i) => (React.createElement("div", { key: i, style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 20,
                        padding: '13px 18px',
                        fontSize: 24,
                        background: r.mine ? gold : '#ffffffdb',
                        marginTop: i ? 7 : 0,
                        borderRadius: rail ? 2 : 10
                    } },
                    React.createElement("b", { style: { width: 44, textAlign: 'center', color: r.place <= 3 ? '#85531e' : ink } }, String(r.place).padStart(2, '0')),
                    React.createElement("span", { style: { flex: 1 } },
                        r.label,
                        r.mine ? '  ·  我' : ''),
                    React.createElement("b", null,
                        r.points,
                        " \u5206")))))),
        React.createElement("div", { style: { fontSize: 21, textAlign: 'center', color: ink, marginTop: 18 } }, "\u6BCF\u9898\u4EC5\u9996\u4F4D\u7B54\u5BF9\u8005\u5F97\u5206 \u00B7 \u666E\u901A +1 \u00B7 \u56F0\u96BE +2")));
}

export { QuizRank as default };
