import React from 'react';
import { Page, Section, Empty } from './CardKit.js';

function ArchiveCard({ data: d }) {
    const rail = d.game === 'sr';
    const accent = rail ? '#9b6626' : '#926635', paper = rail ? '#f2f3f5' : '#f7f2e9';
    const progress = d.progress;
    return (React.createElement(Page, { game: d.game, kind: 'archive', title: d.title, tag: '\u55B5\u55B5\u8D44\u6599\u5E93', meta: d.meta },
        React.createElement(Section, { title: d.header, extra: d.page + ' / ' + d.pages + ' 页' },
            progress !== undefined && (React.createElement("div", { style: { background: paper, borderRadius: 14, padding: 20, marginBottom: 15 } },
                React.createElement("div", { style: { background: '#ded7c9', height: 12, borderRadius: 7, overflow: 'hidden' } },
                    React.createElement("div", { style: { width: progress * 100 + '%', height: '100%', background: '#c29b59' } })),
                React.createElement("div", { style: { fontSize: 20, color: accent, marginTop: 12 } }, "\u6309\u4E2A\u4EBA\u6807\u8BB0\u7EDF\u8BA1 \u00B7 \u7528 /\u539F\u795E\u6210\u5C31\u6807\u8BB0 + \u7F16\u53F7\u8BB0\u5F55\u5B8C\u6210"))),
            d.monster ? (React.createElement("div", { style: { color: '#38445a' } },
                React.createElement("div", { style: { display: 'flex', gap: 22, alignItems: 'center', background: paper, padding: 22, border: '5px double #decdb4', borderRadius: 16 } },
                    d.rows[0].icon && React.createElement("img", { width: 172, src: d.rows[0].icon, style: { background: '#eadfcf', borderRadius: 85 } }),
                    React.createElement("div", { style: { flex: 1 } }, d.monster.fields.map(([name, value], i) => (React.createElement("div", { key: i, style: { fontSize: 23, lineHeight: 1.52, marginBottom: 9 } },
                        React.createElement("b", { style: { color: accent } }, name),
                        React.createElement("div", null, value)))))),
                !!d.monster.drops.length && (React.createElement(React.Fragment, null,
                    React.createElement("h3", { style: { margin: '25px 0 15px', fontSize: 28 } }, "\u6389\u843D\u7269\u54C1"),
                    React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 } }, d.monster.drops.map((x, i) => (React.createElement("div", { key: i, style: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 20, background: paper, borderRadius: 12, padding: 10 } },
                        x.icon && React.createElement("img", { width: 57, src: x.icon }),
                        React.createElement("b", null, x.name))))))),
                d.monster.story && React.createElement("p", { style: { fontSize: 22, lineHeight: 1.7, whiteSpace: 'pre-line' } }, d.monster.story))) : d.body ? (React.createElement("article", { style: {
                    padding: 28,
                    border: rail ? '2px dashed #c0c3c9' : '5px double #decdb4',
                    background: paper,
                    color: '#333d50',
                    fontSize: 25,
                    lineHeight: 1.75,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    borderRadius: rail ? 4 : 18
                } },
                d.rows[0].icon && (React.createElement("img", { src: d.rows[0].icon, width: d.title === '敌人图鉴' ? 180 : 100, style: { float: 'right', margin: '0 0 12px 16px', background: '#e4ded2', borderRadius: 14 } })),
                d.body)) : !d.rows.length ? (React.createElement(Empty, null, d.hint)) : (React.createElement("div", { style: { display: 'grid', gap: 12 } }, d.rows.map(x => (React.createElement("div", { key: x.id, style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: 17,
                    background: paper,
                    borderLeft: '5px solid #c2a374',
                    borderRadius: rail ? 3 : 13
                } },
                x.icon && React.createElement("img", { width: 76, height: 76, style: { objectFit: 'contain' }, src: x.icon }),
                React.createElement("div", { style: { flex: 1, overflowWrap: 'anywhere', color: '#303c54' } },
                    React.createElement("b", { style: { fontSize: 26 } }, x.name),
                    React.createElement("div", { style: { fontSize: 21, lineHeight: 1.55, marginTop: 6, color: accent } }, x.note))))))))));
}

export { ArchiveCard as default };
