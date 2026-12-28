import React from 'react';
import { Page, Metrics, Section, Face, Empty } from './CardKit.js';

function WeaponCard({ data }) {
    const { uid, avatars = [], filterText } = data;
    let list = avatars.filter(a => a.weapon && a.weapon.rarity > 1);
    let filterRarity = 0;
    if (/五星|5星/.test(filterText)) {
        filterRarity = 5;
    }
    else if (/四星|4星/.test(filterText)) {
        filterRarity = 4;
    }
    if (filterRarity > 0) {
        list = list.filter(a => a.weapon.rarity === filterRarity);
    }
    list.sort((a, b) => {
        const diff = b.weapon.rarity - a.weapon.rarity;
        if (diff !== 0) {
            return diff;
        }
        const lvDiff = b.weapon.level - a.weapon.level;
        if (lvDiff !== 0) {
            return lvDiff;
        }
        return b.weapon.affix_level - a.weapon.affix_level;
    });
    const count5 = list.filter(a => a.weapon.rarity === 5).length;
    const count4 = list.filter(a => a.weapon.rarity === 4).length;
    const countOther = list.filter(a => a.weapon.rarity <= 3).length;
    return (React.createElement(Page, { kind: 'armory', uid: uid, title: '\u6B66\u5668\u4E00\u89C8', tag: filterText || '装备库' },
        React.createElement(Metrics, { items: [
                ['五星', count5],
                ['四星', count4],
                ['其他', countOther]
            ] }),
        React.createElement(Section, { title: '\u88C5\u5907\u660E\u7EC6', extra: list.length + ' 件' },
            React.createElement("div", { className: 'arsenal' }, list.map(a => (React.createElement("div", { key: a.id, className: 'paper' },
                React.createElement(Face, { game: 'item', src: a.weapon.icon, name: a.weapon.name, star: a.weapon.rarity, square: true, mark: '精' + a.weapon.affix_level }),
                React.createElement("div", null,
                    React.createElement("strong", null, a.weapon.name),
                    React.createElement("b", null,
                        "Lv.",
                        a.weapon.level),
                    React.createElement("div", { className: 'pair' },
                        React.createElement(Face, { name: a.name, src: a.icon }),
                        a.name)))))),
            !list.length && React.createElement(Empty, null, "\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u6B66\u5668"))));
}

export { WeaponCard as default };
