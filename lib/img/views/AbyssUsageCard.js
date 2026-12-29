import React from 'react';
import { Page, Face, Empty } from './CardKit.js';

const RANK_LABELS = {
    s1: 'S+',
    s: 'S',
    a: 'A',
    b: 'B',
    c: 'C',
    f: 'F'
};
const RANK_ORDER = ['s1', 's', 'a', 'b', 'c', 'f', 'other'];
function AbyssUsageCard({ data }) {
    const groups = new Map();
    for (const rank of RANK_ORDER) {
        groups.set(rank, []);
    }
    for (const item of data.list) {
        const arr = groups.get(item.rankClass);
        if (arr) {
            arr.push(item);
        }
        else {
            groups.get('other')?.push(item);
        }
    }
    for (const arr of groups.values()) {
        arr.sort((a, b) => b.useRate - a.useRate);
    }
    return (React.createElement(Page, { title: data.title || '角色使用率', tag: '\u793E\u533A\u6837\u672C', kind: 'usage', meta: [data.version, data.caption].filter(Boolean).join(' · '), footer: data.update, compact: true },
        RANK_ORDER.map(rank => {
            const group = groups.get(rank) ?? [];
            return group.length ? (React.createElement("div", { className: 'paper tier', key: rank, "data-tier": rank },
                rank !== 'other' && React.createElement("strong", null, RANK_LABELS[rank]),
                React.createElement("div", null, group.map(c => (React.createElement("div", { key: c.name },
                    React.createElement(Face, { name: c.name, star: c.rarity, src: c.faceImg, square: true }),
                    React.createElement("small", null, c.name),
                    React.createElement("b", null,
                        c.useRate > 0 && c.useRate < 0.05 ? '<0.1' : c.useRate.toFixed(1),
                        "%"))))))) : null;
        }),
        !data.list.length && React.createElement(Empty, null, "\u6682\u65E0\u4F7F\u7528\u6570\u636E")));
}

export { AbyssUsageCard as default };
