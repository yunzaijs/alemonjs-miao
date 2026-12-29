import React from 'react';
import { Page, Section, Face } from './CardKit.js';

const palette = {
    same: ['#dcf0e3', '#226642', '✓'],
    near: ['#fbe8c9', '#964e13', '≈'],
    different: ['#e7e9ed', '#535c69', '×'],
    unknown: ['#f2f1ef', '#6b6a69', '?']
};
function IntelCard({ data: d, faces = {} }) {
    const t = d.intel;
    const rail = d.game === 'sr';
    const accent = rail ? '#946012' : '#895e33';
    const panel = {
        padding: '16px 18px',
        background: rail ? '#f5f6f8' : '#faf6ee',
        border: rail ? '2px dashed #c7c9cd' : '4px double #deceb5',
        borderRadius: rail ? 4 : 15,
        color: '#354053'
    };
    const prefix = rail ? '/星铁' : '/原神';
    function row(entry, answer = false) {
        return (React.createElement("div", { key: (answer ? 'target' : 'guess') + entry.name, style: { ...panel, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 } },
            React.createElement("div", { style: { width: 118, textAlign: 'center', flexShrink: 0, fontSize: 19, fontWeight: 700, overflowWrap: 'anywhere' } },
                React.createElement(Face, { src: faces[entry.name], game: d.game, name: entry.name, square: rail }),
                React.createElement("div", { style: { marginTop: 6 } }, entry.name)),
            React.createElement("div", { style: { flex: 1, display: 'grid', gridTemplateColumns: 'repeat(' + (rail ? 5 : 4) + ',minmax(0,1fr))', gap: 7 } }, entry.cells.map(c => {
                const [background, color, mark] = palette[c.state];
                return (React.createElement("div", { key: c.label, style: { background, color, borderRadius: rail ? 3 : 9, textAlign: 'center', padding: '6px 3px', overflowWrap: 'anywhere' } },
                    React.createElement("div", { style: { fontSize: 16 } },
                        c.label,
                        " ",
                        answer ? '' : mark),
                    React.createElement("b", { style: { fontSize: 19 } },
                        c.value,
                        c.arrow)));
            }))));
    }
    return (React.createElement(Page, { game: d.game, kind: 'trivia', title: '\u60C5\u62A5\u731C\u89D2\u8272', tag: d.status, meta: d.answer ? d.clue : '剩余 ' + d.seconds + ' 秒 · 最多 8 次' },
        React.createElement(Section, { title: d.answer ? '答案 · ' + d.answer : '推理记录', extra: '已猜 ' + t.rows.length + ' / ' + t.limit + (d.answer ? '' : '　候选 ' + t.remaining + ' 人') },
            t.target && row(t.target, true),
            React.createElement("div", { style: { ...panel, fontSize: 19, lineHeight: 1.65, marginBottom: 14 } },
                React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', fontWeight: 700 } }, Object.values(palette).map(([background, color, mark], i) => (React.createElement("span", { key: mark, style: { background, color, padding: '2px 16px', borderRadius: 6 } },
                    mark,
                    " ",
                    ['相同', '接近', '不同', '未知'][i])))),
                React.createElement("div", { style: { marginTop: 9 } }, "\u2191 \u76EE\u6807\u66F4\u665A \u00B7 \u2193 \u76EE\u6807\u66F4\u65E9 \u00B7 \u9996UP \u53D6\u6D3B\u52A8\u6C60\u9996\u6B21\u8BB0\u5F55\uFF0C\u975E\u4E0A\u7EBF\u65F6\u95F4"),
                React.createElement("div", null,
                    "\u63A5\u8FD1\u8868\u793A\u540C\u4E00\u6216\u76F8\u90BB\u5927\u7248\u672C",
                    rail ? '' : '，生日为同月或相邻月',
                    "\u3002")),
            t.rows.filter(x => x.name !== t.target?.name).map(x => row(x))),
        !d.answer && (React.createElement(Section, { title: t.rows.length ? '下一次尝试' : '选择起始角色', extra: '\u4E5F\u53EF\u8F93\u5165\u5176\u4ED6\u89D2\u8272\u540D' },
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 10 } }, t.suggestions.map(name => (React.createElement("div", { key: name, style: { ...panel, textAlign: 'center', padding: '16px 8px' } },
                React.createElement(Face, { src: faces[name], name: name, game: d.game, square: rail }),
                React.createElement("div", { style: { fontSize: 20, fontWeight: 700, marginTop: 7, overflowWrap: 'anywhere' } }, name))))),
            React.createElement("div", { style: { marginTop: 20, fontSize: 21, color: accent } },
                "\u53D1\u9001 ",
                prefix,
                "\u60C5\u62A5\u4F5C\u7B54 \u89D2\u8272\u540D\uFF0C\u6216\u70B9\u51FB\u6D88\u606F\u4E0B\u65B9\u6309\u94AE")))));
}

export { IntelCard as default };
