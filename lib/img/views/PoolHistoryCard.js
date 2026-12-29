import React from 'react';
import { Page, Section, Face } from './CardKit.js';

function PoolHistoryCard({ data: d, faces = {} }) {
    const rail = d.game === 'sr';
    const gold = rail ? '#966318' : '#91663d';
    const panel = {
        background: rail ? '#f4f5f7' : '#f8f3eb',
        border: rail ? '2px dashed #cbccd1' : '4px double #dfcfb6',
        borderRadius: rail ? 5 : 14,
        color: '#354053',
        padding: '16px 20px',
        marginBottom: 16
    };
    const tag = rail ? '跃迁档案' : '祈愿档案';
    return (React.createElement(Page, { game: d.game, kind: 'trivia', title: d.title, tag: tag, meta: '社区档案 · ' + d.scope + ' 版本 · 北京时间' },
        d.shown.length ? (React.createElement(Section, { title: '收录 ' + d.total + ' 期', extra: d.label },
            d.status && React.createElement("div", { style: { fontSize: 21, color: gold, marginBottom: 16, fontWeight: 600 } }, d.status),
            d.shown.map(({ row: r, groups }) => (React.createElement("div", { style: panel, key: r.from + String(r.mix) },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 } },
                    React.createElement("b", { style: { background: rail ? '#30333b' : '#65523f', color: '#ffe8b7', fontSize: 23, padding: '6px 14px', borderRadius: rail ? 3 : 8 } },
                        r.version,
                        " ",
                        r.half),
                    React.createElement("b", { style: { color: gold, fontSize: 20 } }, r.mix ? '集录祈愿' : rail ? '活动跃迁' : '活动祈愿'),
                    React.createElement("span", { style: { marginLeft: 'auto', fontSize: 19 } },
                        r.from.slice(0, 10),
                        " \u81F3 ",
                        r.to.slice(0, 10))),
                groups.map(g => (React.createElement("div", { key: g.key, style: { display: 'flex', alignItems: 'flex-start', gap: 15, borderTop: '1px solid #d6cec0', padding: '12px 0 6px' } },
                    React.createElement("b", { style: { color: g.key.endsWith('5') ? gold : '#765a98', fontSize: 20, width: 88, flexShrink: 0 } }, g.label),
                    g.key === 'char5' && d.full ? (React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', flex: 1, gap: 8 } }, g.names.map(name => (React.createElement("div", { key: name, style: { textAlign: 'center', background: name === d.item ? '#ffe4a3' : '#ffffff99', borderRadius: 8, padding: 8 } },
                        React.createElement(Face, { game: d.game, name: name, src: faces[name], square: rail }),
                        React.createElement("div", { style: { fontSize: 20, fontWeight: 700, marginTop: 5, overflowWrap: 'anywhere' } }, name)))))) : (React.createElement("div", { style: { flex: 1, fontSize: 21, lineHeight: 1.55, overflowWrap: 'anywhere' } }, g.names.map((n, i) => (React.createElement(React.Fragment, { key: n },
                        i > 0 ? '、' : '',
                        React.createElement("span", { style: { background: n === d.item ? '#ffe0a0' : undefined, fontWeight: n === d.item ? 800 : 500 } }, n)))))))))))))) : (React.createElement(Section, { title: d.help ? '选择查询方式' : '没有匹配的卡池', extra: '\u672C\u5730\u6863\u6848' },
            !d.help && React.createElement("div", { style: { ...panel, fontSize: 23 } }, d.hint),
            d.intro.map((cmd, i) => (React.createElement("div", { key: cmd, style: { ...panel, fontSize: 23, display: 'flex', gap: 28 } },
                React.createElement("b", { style: { color: gold } }, ['浏览历史', '版本与半期', '角色记录', '装备详情'][i]),
                cmd))))),
        React.createElement("div", { style: { fontSize: 19, lineHeight: 1.6, color: '#687080' } },
            "\u6BCF\u4E2A\u534A\u671F\u5355\u72EC\u8BB0\u5F55",
            rail ? '' : '，集录祈愿另列',
            "\u3002\u4EC5\u4F9B\u5386\u53F2\u67E5\u8BE2\uFF0C\u5F53\u671F\u5B89\u6392\u4EE5\u6E38\u620F\u516C\u544A\u4E3A\u51C6\u3002")));
}

export { PoolHistoryCard as default };
