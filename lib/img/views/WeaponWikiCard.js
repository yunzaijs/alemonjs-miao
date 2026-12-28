import React from 'react';
import { Page, Section } from './CardKit.js';
import Emblem from './Emblem.js';

function WeaponWikiCard({ data: d }) {
    const sr = d.game === 'sr' || d.weaponType === '光锥';
    return (React.createElement(Page, { game: sr ? 'sr' : 'gs', kind: 'blueprint', title: d.name, tag: sr ? '光锥图鉴' : '武器图鉴', meta: d.weaponType },
        React.createElement("div", { className: 'paper schematic' },
            React.createElement("div", { className: 'diagram' },
                React.createElement(Emblem, { name: d.weaponType })),
            React.createElement("div", null,
                React.createElement("h3", null, d.weaponType),
                React.createElement("b", null, d.rarity ? '★'.repeat(d.rarity) : '稀有度未收录'),
                React.createElement("p", null, "\u57FA\u7840\u653B\u51FB\u529B \u2014"),
                React.createElement("p", null, "\u526F\u5C5E\u6027 \u2014"),
                React.createElement("p", null,
                    "\u6700\u9AD8\u7B49\u7EA7 ",
                    sr ? 'Lv.80' : 'Lv.90'))),
        React.createElement(Section, { title: '\u7A81\u7834\u6750\u6599' },
            React.createElement("div", { className: 'paper tags' }, [sr ? '光锥材料' : '武器突破材料', '精英怪物掉落', '普通怪物掉落'].map(t => (React.createElement("em", { key: t }, t))))),
        React.createElement("p", { className: 'note' }, "\u8BE6\u7EC6\u5C5E\u6027\u4E0E\u6750\u6599\u6570\u636E\u5C1A\u672A\u6536\u5F55")));
}

export { WeaponWikiCard as default };
