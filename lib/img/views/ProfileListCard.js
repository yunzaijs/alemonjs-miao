import React from 'react';
import { Page, Section, Empty, Face, Gear } from './CardKit.js';

function ProfileListCard({ data: d }) {
    return (React.createElement(Page, { game: d.game, title: d.nickname || '面板列表', uid: d.uid, meta: d.level ? 'Lv.' + d.level : undefined, kind: 'profiles', tag: '\u9762\u677F\u5217\u8868', footer: [d.servName ?? (d.game === 'sr' ? 'Mihomo' : 'Enka'), d.updateTime].filter(Boolean).join(' · ') },
        React.createElement(Section, { title: '\u89D2\u8272\u5C55\u793A', extra: d.avatars.length + ' 位' },
            !d.avatars.length && React.createElement(Empty, null, "\u6682\u65E0\u516C\u5F00\u89D2\u8272"),
            d.avatars.map(a => (React.createElement("div", { key: a.id, className: 'paper profile-row' },
                React.createElement(Face, { game: d.game, src: a.icon, name: a.name, star: a.rarity }),
                React.createElement("div", null,
                    React.createElement("div", { className: 'row' },
                        React.createElement("h3", null,
                            a.name,
                            " ",
                            React.createElement("em", null, a.element)),
                        React.createElement("b", null,
                            "Lv.",
                            a.level,
                            " \u00B7 ",
                            a.cons,
                            d.game === 'sr' ? '魂' : '命')),
                    React.createElement(Gear, { game: d.game, avatar: a })))))),
        React.createElement("p", { className: 'note' },
            "\u53D1\u9001 /",
            d.game === 'sr' ? '星铁' : '原神',
            "\u89D2\u8272\u540D\u9762\u677F ",
            d.uid,
            " \u67E5\u770B\u5BF9\u5E94\u5C55\u793A\u67DC")));
}

export { ProfileListCard as default };
