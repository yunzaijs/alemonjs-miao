import React from 'react';
import { Page, Face } from './CardKit.js';

function AvatarCard({ data: d }) {
    const a = d.avatar, zzz = d.game === 'zzz', sr = d.game === 'sr';
    const rank = (x) => (x.actived_constellation_num ?? 0) + (sr ? '魂' : zzz ? '影' : '命');
    return (React.createElement(Page, { game: d.game, kind: 'portrait-card', tag: d.title, title: a.name, uid: d.uid, meta: [a.element, 'Lv.' + a.level, rank(a)].join(' · ') },
        React.createElement("div", { className: 'portrait-stage' },
            React.createElement("div", { className: 'orbit' }),
            a.image ? React.createElement("img", { src: a.image }) : React.createElement(Face, { name: a.name, game: d.game, src: a.icon, star: a.rarity })),
        React.createElement("div", { className: 'paper row' },
            React.createElement("div", null,
                a.fetter > 0 && React.createElement("b", null,
                    "\u597D\u611F\u7B49\u7EA7 ",
                    a.fetter),
                React.createElement("h3", null, '★'.repeat(Math.min(5, Math.max(0, a.rarity))))),
            a.weapon && (React.createElement("div", { className: 'pair' },
                React.createElement(Face, { square: true, name: a.weapon.name, src: a.weapon.icon, game: 'item', star: a.weapon.rarity }),
                React.createElement("div", null,
                    React.createElement("strong", null, a.weapon.name),
                    React.createElement("small", null,
                        "Lv.",
                        a.weapon.level,
                        " \u00B7 \u7CBE\u70BC ",
                        a.weapon.affix_level)))))));
}

export { AvatarCard as default };
