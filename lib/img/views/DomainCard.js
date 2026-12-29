import React from 'react';
import { Page, Section } from './CardKit.js';

function DomainCard({ data: d, icons = {} }) {
    return (React.createElement(Page, { game: 'gs', kind: 'simulator', title: '\u5723\u9057\u7269\u526F\u672C', tag: '\u55B5\u55B5\u5DE5\u574A', meta: '\u6BCF\u6B21\u6A21\u62DF\u4ECE\u4E24\u5957\u5723\u9057\u7269\u4E2D\u7B49\u6982\u7387\u62BD\u53D6\u4E00\u5957' },
        React.createElement(Section, { title: '\u526F\u672C\u4E0E\u6389\u843D', extra: d.page + ' / ' + d.pages + ' 页' },
            React.createElement("div", { style: { display: 'grid', gap: 13 } }, d.items.map((x, i) => (React.createElement("div", { key: x.name, style: { padding: '16px 22px', background: '#f7f2ea', border: '4px double #ddceb6', borderRadius: 14, color: '#364156' } },
                React.createElement("div", { style: { display: 'flex', gap: 13, alignItems: 'center' } },
                    React.createElement("b", { style: { color: '#987349', fontSize: 24 } }, String(i + 1 + (d.page - 1) * 6).padStart(2, '0')),
                    React.createElement("b", { style: { fontSize: 26 } }, x.name),
                    React.createElement("span", { style: { marginLeft: 'auto', color: '#865f31', fontSize: 19 } }, x.aliases.join(' · '))),
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 11 } }, x.sets.map(name => (React.createElement("div", { key: name, style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        background: '#fffaf3',
                        padding: '5px 10px',
                        minHeight: 56,
                        fontSize: 21,
                        borderRadius: 6
                    } },
                    icons[name] ? (React.createElement("img", { src: icons[name], width: 46, height: 46, style: { objectFit: 'contain', background: '#ecdfc8', borderRadius: 8 }, alt: '' })) : (React.createElement("span", { style: { color: '#b08e55' } }, "\u2726")),
                    name))))))))),
        React.createElement("div", { style: { fontSize: 20, color: '#6e583c', marginTop: 20 } }, "\u6307\u5B9A\u526F\u672C\u7528 /\u55B5\u55B5\u5237\u526F\u672C \u7EDD\u7F18 \u65F6\u4E4B\u6C99\uFF0C\u6307\u5B9A\u5957\u88C5\u7528 /\u55B5\u55B5\u5237\u5723\u9057\u7269 \u7EDD\u7F18 \u65F6\u4E4B\u6C99\u3002")));
}

export { DomainCard as default };
