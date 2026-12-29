import React from 'react';
import { Page, Section, Face } from './CardKit.js';

function UsageChanges({ data: d }) {
    const grid = {
        display: 'grid',
        gridTemplateColumns: '1fr 116px 116px 146px',
        alignItems: 'center',
        textAlign: 'right',
        fontSize: 21,
        padding: '8px 16px'
    };
    return (React.createElement(Page, { kind: 'usage-change', title: (d.subject ?? '深渊') + '使用率变化', tag: '\u793E\u533A\u6837\u672C', meta: d.version + ' · ' + d.caption, footer: d.update, compact: true },
        React.createElement(Section, { title: '\u4E24\u671F\u5BF9\u6BD4', extra: '\u6309\u53D8\u5316\u5E45\u5EA6\u6392\u5E8F' },
            React.createElement("div", { className: 'paper' },
                React.createElement("div", { style: { ...grid, color: '#7f694b', background: '#ece4d6' } },
                    React.createElement("span", { style: { textAlign: 'left' } }, "\u89D2\u8272"),
                    React.createElement("span", null, "\u4E0A\u671F"),
                    React.createElement("span", null, "\u672C\u671F"),
                    React.createElement("span", null, "\u53D8\u5316 / \u767E\u5206\u70B9")),
                d.list.map(r => (React.createElement("div", { key: r.name, style: { ...grid, borderBottom: '1px solid #e5dbcc' } },
                    React.createElement("span", { style: { display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left' } },
                        React.createElement("div", { style: { '--d': '52px' } },
                            React.createElement(Face, { name: r.name, src: r.faceImg, star: r.star, square: true })),
                        React.createElement("b", null, r.name)),
                    React.createElement("span", { style: { color: '#797368' } },
                        r.previous.toFixed(1),
                        "%"),
                    React.createElement("b", null,
                        r.rate.toFixed(1),
                        "%"),
                    React.createElement("b", { style: { color: r.delta > 0 ? '#367d66' : r.delta < 0 ? '#b55744' : '#777' } },
                        r.delta > 0 ? '+' : '',
                        r.delta.toFixed(1)))))))));
}

export { UsageChanges as default };
