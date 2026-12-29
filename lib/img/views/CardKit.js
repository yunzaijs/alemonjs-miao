import React from 'react';
import HTML from './HTML.js';
import { getCharacterFace } from '../../assets/character/index.js';
import fileUrl from '../../assets/common/bg/cover-gs.webp.js';
import fileUrl$2 from '../../assets/common/bg/cover-sr.webp.js';
import fileUrl$1 from '../../assets/common/bg/cover-zzz.webp.js';

const games = {
    gs: ['原神', fileUrl],
    sr: ['崩坏：星穹铁道', fileUrl$2],
    zzz: ['绝区零', fileUrl$1],
    bh3: ['崩坏3', ''],
    common: ['喵喵', fileUrl]
};
function Page({ game = 'gs', title, tag, meta, uid, children, kind, hero, footer, scene, compact = false }) {
    const [label, cover] = games[game] ?? games.gs;
    return (React.createElement(HTML, { game: game, style: { width: '780px' }, className: 'folio ' + kind + (compact ? ' compact' : '') },
        React.createElement("main", { style: {
                '--scene': 'url(' +
                    encodeURI(scene ?? cover)
                        .replaceAll('(', '%28')
                        .replaceAll(')', '%29') +
                    ')'
            } },
            React.createElement("header", { className: 'cover' },
                React.createElement("div", { className: 'strap' },
                    React.createElement("span", null,
                        React.createElement("i", null),
                        label),
                    React.createElement("span", null, tag)),
                React.createElement("div", { className: 'identity' },
                    hero,
                    React.createElement("div", null,
                        React.createElement("h1", null, title),
                        meta && React.createElement("div", { className: 'meta' }, meta),
                        uid && React.createElement("div", { className: 'uid' },
                            "UID ",
                            uid)))),
            React.createElement("article", null, children),
            React.createElement("footer", null,
                React.createElement("span", null, footer),
                React.createElement("b", null, "MIAO / ALemonJS")))));
}
function Section({ title, extra, children, styleName = '' }) {
    return (React.createElement("section", { className: styleName },
        React.createElement("h2", null,
            React.createElement("i", null),
            title,
            React.createElement("small", null, extra)),
        children));
}
function Metrics({ items }) {
    return (React.createElement("div", { className: 'metrics' }, items.map(([label, value]) => (React.createElement("div", { key: label },
        React.createElement("b", null, value ?? '—'),
        React.createElement("span", null, label))))));
}
function Face({ name, src, game = 'gs', star, mark, square = false }) {
    const img = src?.trim() ? src : (game === 'sr' || game === 'gs') && getCharacterFace(game, name);
    return (React.createElement("span", { className: 'face' + (square ? ' square' : ''), "data-star": star },
        img ? React.createElement("img", { src: img }) : React.createElement("strong", null, name?.slice(0, 1) || '◇'),
        mark !== undefined && mark !== null && React.createElement("b", null, mark)));
}
function Gauge({ value, max = 100 }) {
    return (React.createElement("div", { className: 'gauge' },
        React.createElement("div", { style: { width: Math.min(100, Math.max(0, (100 * value) / (max || 1))) + '%' } })));
}
function Empty({ children }) {
    return (React.createElement("div", { className: 'empty' },
        React.createElement("svg", { width: '96', height: '80', viewBox: '0 0 96 80', fill: 'none', stroke: 'currentColor', strokeWidth: '2' },
            React.createElement("path", { d: 'M8 24Q28 17 48 30Q68 17 88 24V65Q66 60 48 72Q30 60 8 65Z M48 30V72M14 30V58Q29 55 41 63M82 30V58Q67 55 55 63' }),
            React.createElement("path", { fill: 'currentColor', stroke: 'none', d: 'M48 0Q49 12 61 13Q49 14 48 26Q47 14 35 13Q47 12 48 0M69 2L71 9L78 11L71 13L69 20L67 13L60 11L67 9Z' })),
        children));
}
function Gear({ avatar, game }) {
    const w = avatar.weapon, arts = avatar.artifacts ?? [];
    return (React.createElement("div", { className: 'gear' },
        w && (React.createElement("div", { className: 'equip' },
            React.createElement(Face, { src: w.icon, game: 'item', name: w.name, star: w.rarity, square: true, mark: '精' + w.affix }),
            React.createElement("div", null,
                React.createElement("b", null, w.name),
                React.createElement("small", null,
                    "Lv.",
                    w.level)))),
        arts.length > 0 && (React.createElement("div", { className: 'slots' }, Array.from({ length: game === 'sr' ? 6 : 5 }, (_, i) => {
            const art = arts.find(a => Number(a.pos) === i + 1);
            return art ? (React.createElement("div", { key: i },
                React.createElement(Face, { name: art.name || art.setName, game: 'item', src: art.icon, star: art.rarity }),
                React.createElement("b", null,
                    "+",
                    art.level))) : (React.createElement("div", { key: i },
                React.createElement("span", { className: 'vacant' }, "\u25C7"),
                React.createElement("b", null, "\u2014")));
        })))));
}
function clean(value) {
    return value?.replace(/<[^>]*>/g, '').replace(/\\n/g, '\n') ?? '';
}

export { Empty, Face, Gauge, Gear, Metrics, Page, Section, clean };
