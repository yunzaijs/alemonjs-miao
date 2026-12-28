import React from 'react';
import { Page, Section, Face, Gauge, Empty } from './CardKit.js';

function AbyssStatCard({ data: d }) {
    const sorted = [...d.list].sort((a, b) => b.holdRate - a.holdRate);
    return (React.createElement(Page, { title: d.title || '角色持有率', tag: '\u89D2\u8272\u7EDF\u8BA1', kind: 'ownership', meta: d.version, footer: d.update, compact: true },
        [5, 4].map(star => {
            const items = sorted.filter(x => x.rarity === star);
            return items.length ? (React.createElement(Section, { key: star, title: star === 5 ? '五星角色' : '四星角色', extra: '\u6301\u6709\u7387 / \u5E73\u5747\u547D\u5EA7' },
                React.createElement("div", { className: 'ownership-grid' }, items.map(c => (React.createElement("div", { className: 'paper', key: c.name },
                    React.createElement(Face, { name: c.name, star: star, src: c.faceImg }),
                    React.createElement("div", null,
                        React.createElement("div", { className: 'row' },
                            React.createElement("strong", null, c.name),
                            React.createElement("b", null,
                                c.holdRate.toFixed(1),
                                "%")),
                        React.createElement(Gauge, { value: c.holdRate }),
                        React.createElement("small", null, c.avgCons === undefined ? '暂无登场命座' : '平均 ' + c.avgCons.toFixed(1) + ' 命')))))))) : null;
        }),
        !sorted.length && React.createElement(Empty, null, "\u6682\u65E0\u6301\u6709\u6570\u636E")));
}

export { AbyssStatCard as default };
