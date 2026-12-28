import React from 'react';
import { Page, Face, Section, clean, Empty } from './CardKit.js';
import { loadGsCharacter } from '../../model/miao/gsData.js';
import { Lore } from './AtlasCard.js';

function CharWikiCard({ data: d }) {
    const g = loadGsCharacter(d.name);
    const title = { wiki: '角色资料', talent: '天赋详解', cons: '命之座' }[d.mode];
    return (React.createElement(Page, { kind: 'wiki ' + d.mode, title: d.name, tag: title, meta: [d.element, d.weaponType, '★'.repeat(d.rarity)].join(' · '), hero: React.createElement(Face, { name: d.name, src: d.faceImg, star: d.rarity }) },
        d.mode === 'wiki' && (React.createElement(Section, { title: g?.title ?? title },
            React.createElement("div", { className: 'paper passport' },
                React.createElement("div", null,
                    React.createElement("strong", null, d.name),
                    React.createElement("small", null, d.abbr)),
                React.createElement("div", null, [
                    ['所属', g?.allegiance],
                    ['生日', g?.birthday],
                    ['命之座', g?.astro],
                    ['中文配音', g?.cncv],
                    ['日文配音', g?.jpcv]
                ].map(([k, val]) => (React.createElement("div", { key: k, className: 'row' },
                    k,
                    React.createElement("b", null, val ?? '—')))))),
            g?.desc && React.createElement("blockquote", null, clean(g.desc)))),
        d.mode === 'talent' && g && (React.createElement(React.Fragment, null,
            React.createElement(Lore, { title: '\u6218\u6597\u5929\u8D4B', items: g.talents }),
            React.createElement(Lore, { title: '\u56FA\u6709\u5929\u8D4B', items: g.passives }))),
        d.mode === 'cons' && g && React.createElement(Lore, { title: g.astro || title, items: g.constellations }),
        !g && d.mode !== 'wiki' && React.createElement(Empty, null, "\u6682\u65E0\u6536\u5F55\u8BE6\u60C5")));
}

export { CharWikiCard as default };
