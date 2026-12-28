import React from 'react';
import { Page, Face, Section, Empty } from './CardKit.js';

function AvatarCard({ data: d }) {
    const a = d.avatar, zzz = d.game === 'zzz', sr = d.game === 'sr', list = [...(d.avatars ?? [])].sort((x, y) => y.level - x.level || y.rarity - x.rarity || y.actived_constellation_num - x.actived_constellation_num);
    const rank = (x) => (x.actived_constellation_num ?? 0) + (sr ? '魂' : zzz ? '影' : '命');
    return (React.createElement(Page, { game: d.game, kind: a ? 'portrait-card' : 'collection', tag: d.relation ?? d.title, title: a?.name ?? d.title, uid: d.uid, meta: a ? [a.element, 'Lv.' + a.level, rank(a)].join(' · ') : undefined }, a ? (React.createElement(React.Fragment, null,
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
                        a.weapon.affix_level))))))) : (React.createElement(Section, { title: zzz ? '我的代理人' : '我的角色', extra: '共 ' + list.length + ' 位' },
        !list.length && React.createElement(Empty, null, "\u6682\u65E0\u89D2\u8272\u8BB0\u5F55"),
        React.createElement("div", { className: 'collection-grid' }, list.map(x => (React.createElement("div", { key: x.id },
            React.createElement(Face, { square: true, name: x.name, game: d.game, src: x.icon, star: x.rarity, mark: zzz ? (x.rarity >= 5 ? 'S' : 'A') : rank(x) }),
            React.createElement("strong", null, x.name),
            React.createElement("small", null,
                "Lv.",
                x.level,
                " \u00B7 ",
                x.element,
                " ",
                zzz && rank(x))))))))));
}

export { AvatarCard as default };
