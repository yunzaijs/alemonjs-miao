import React from 'react';
import { Page, Face, Section } from './CardKit.js';
import { loadGsCharacter } from '../../model/miao/gsData.js';
import Emblem from './Emblem.js';

function CharMaterialCard({ data: d }) {
    const m = loadGsCharacter(d.name)?.materials;
    const categories = [
        {
            title: '角色突破',
            items: [
                ['元素宝石', m?.gem],
                ['首领掉落', m?.boss],
                ['区域特产', m?.specialty],
                ['普通掉落', m?.normal]
            ]
        },
        {
            title: '天赋培养',
            items: [
                ['天赋书', m?.talent],
                ['周本掉落', m?.weekly],
                ['普通掉落', m?.normal]
            ]
        }
    ];
    return (React.createElement(Page, { title: d.name, kind: 'shopping', tag: '\u517B\u6210\u6E05\u5355', meta: d.element + ' · ' + d.weaponType, hero: React.createElement(Face, { name: d.name, src: d.faceImg, star: d.rarity }) },
        categories.map(c => (React.createElement(Section, { key: c.title, title: c.title },
            React.createElement("div", { className: 'paper supplies' }, c.items.map(([label, x], i) => (React.createElement("div", { key: i },
                React.createElement("i", null,
                    React.createElement(Emblem, { name: '\u7D20\u6750' })),
                React.createElement("div", null,
                    React.createElement("small", null, label),
                    React.createElement("strong", null, x ?? '未收录'))))))))),
        React.createElement(Section, { title: '\u6B66\u5668\u7A81\u7834', extra: d.weaponType },
            React.createElement("div", { className: 'paper tags' }, ['突破材料', '精英怪物掉落', '普通怪物掉落'].map(t => (React.createElement("em", { key: t }, t)))))));
}

export { CharMaterialCard as default };
