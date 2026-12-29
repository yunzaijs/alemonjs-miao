import React from 'react';
import { Page, Section, Face, Gauge, Empty } from './CardKit.js';

function AbyssStatCard({ data: d }) {
    return (React.createElement(Page, { title: d.title, tag: '\u793E\u533A\u6837\u672C', kind: 'ownership', meta: [d.version, d.caption].filter(Boolean).join(' · '), footer: d.update, compact: true },
        React.createElement(Section, { title: d.average ? '登场角色平均命座' : (d.subject ?? '深渊') + '样本持有率', extra: '\u547D\u5EA7\u4EC5\u7EDF\u8BA1\u767B\u573A\u89D2\u8272' },
            React.createElement("div", { className: 'ownership-grid' }, d.list.map(c => {
                const rate = c.holdRate === undefined ? '持有率未知' : c.holdRate.toFixed(1) + '%';
                const cons = c.avgCons === undefined ? '暂无登场命座' : c.avgCons.toFixed(1) + ' 命';
                return (React.createElement("div", { className: 'paper', key: c.name },
                    React.createElement(Face, { name: c.name, star: c.rarity, src: c.faceImg }),
                    React.createElement("div", null,
                        React.createElement("div", { className: 'row' },
                            React.createElement("strong", null, c.name),
                            React.createElement("b", null, d.average ? cons : rate)),
                        React.createElement(Gauge, { value: (d.average ? c.avgCons : c.holdRate) ?? 0, max: d.average ? 6 : 100 }),
                        React.createElement("small", null, d.average ? '持有率 ' + (c.holdRate === undefined ? '—' : rate) : c.avgCons === undefined ? cons : '平均 ' + cons))));
            }))),
        !d.list.length && React.createElement(Empty, null, "\u6682\u65E0\u7EDF\u8BA1\u6570\u636E")));
}

export { AbyssStatCard as default };
