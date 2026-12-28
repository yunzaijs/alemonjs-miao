import React from 'react';
import { Page, Face, Section, Gauge, Empty } from './CardKit.js';

function BannerCard({ data: d }) {
    if (d.mode === 'single') {
        return (React.createElement(Page, { title: d.charName, kind: 'return-log', tag: '\u590D\u523B\u8BB0\u5F55', hero: React.createElement(Face, { name: d.charName, src: d.faceImg, star: d.rarity }), meta: d.element + ' · ' + d.rarity + ' 星' },
            React.createElement(Section, { title: '\u5386\u6B21\u7948\u613F', extra: d.records.length + ' 期' },
                React.createElement("div", { className: 'paper history' }, d.records.map((r, i) => (React.createElement("div", { key: i, className: 'line' },
                    React.createElement("em", null, r.version),
                    React.createElement("b", null, r.phase === 1 ? '上半期' : '下半期'),
                    React.createElement("span", null,
                        "\u8DDD\u4ECA ",
                        r.daysSince,
                        " \u5929"))))))));
    }
    const max = Math.max(1, ...d.list.map(x => x.daysSince));
    return (React.createElement(Page, { title: '\u89D2\u8272\u590D\u523B\u7EDF\u8BA1', tag: '\u7948\u613F\u6863\u6848', kind: 'rerun', compact: true },
        React.createElement(Section, { title: '\u8DDD\u4E0A\u6B21\u767B\u573A', extra: d.list.length + ' 位角色' },
            React.createElement("div", { className: 'paper' }, d.list.map(c => (React.createElement("div", { key: c.name, className: 'line' },
                React.createElement(Face, { name: c.name, src: c.faceImg, star: c.rarity }),
                React.createElement("div", null,
                    React.createElement("strong", null, c.name),
                    React.createElement("small", null,
                        c.lastVersion,
                        " \u00B7 \u7D2F\u8BA1 ",
                        c.upCount,
                        " \u671F")),
                React.createElement(Gauge, { value: c.daysSince, max: max }),
                React.createElement("b", null,
                    c.daysSince,
                    " \u5929"))))),
            !d.list.length && React.createElement(Empty, null, "\u6682\u65E0\u590D\u523B\u8BB0\u5F55"))));
}

export { BannerCard as default };
