import React from 'react';
import { Page, Face, clean, Section } from './CardKit.js';
import { growAttrName } from '../../model/miao/gsData.js';

const ELEM_CN = {
    pyro: '火',
    hydro: '水',
    anemo: '风',
    electro: '雷',
    dendro: '草',
    cryo: '冰',
    geo: '岩'
};
const WEAPON_CN = {
    sword: '单手剑',
    claymore: '双手剑',
    polearm: '长柄武器',
    bow: '弓',
    catalyst: '法器'
};
function AtlasCard({ data: d }) {
    const g = d.gsData, s = d.srData;
    const attrs = g
        ? [
            ['生命值', g.baseAttr.hp],
            ['攻击力', g.baseAttr.atk],
            ['防御力', g.baseAttr.def],
            [growAttrName(g.growAttr.key), g.growAttr.value + (g.growAttr.key === 'mastery' ? '' : '%')]
        ]
        : (s?.baseAttr.map(a => [a.name, a.num]) ?? []);
    const story = g ?? s;
    return (React.createElement(Page, { game: d.game, kind: 'atlas', title: d.name, tag: d.section ?? '角色图鉴', hero: React.createElement(Face, { name: d.name, game: d.game, src: d.faceImg, star: d.rarity }), meta: React.createElement(React.Fragment, null,
            d.elementIcon && React.createElement("img", { src: d.elementIcon }),
            d.pathIcon && React.createElement("img", { src: d.pathIcon }),
            [
                s && d.name.endsWith('Pro') && '基础形态资料',
                g?.title,
                s?.path,
                g ? ELEM_CN[g.elem] || g.elem : d.element,
                g ? WEAPON_CN[g.weapon] || g.weapon : d.weaponType
            ]
                .filter(Boolean)
                .join(' · '),
            '★'.repeat(d.rarity ?? s?.rarity ?? g?.star ?? 0)) },
        !d.section && story && (React.createElement("div", { className: 'paper bio' },
            React.createElement("p", null, clean(story.desc)),
            React.createElement("div", { className: 'tags' }, [g?.allegiance, g?.birthday, g?.astro, story.cncv && '中配 ' + story.cncv, story.jpcv && '日配 ' + story.jpcv].filter(Boolean).map((x, i) => (React.createElement("em", { key: i }, x)))))),
        !d.section && !!attrs.length && (React.createElement(Section, { title: '\u57FA\u7840\u5C5E\u6027' },
            React.createElement("div", { className: 'attribute-table' }, attrs.map(([k, val], i) => (React.createElement("div", { key: i },
                React.createElement("small", null, k),
                React.createElement("b", null, val))))))),
        (!d.section || d.section === '培养材料') && (!!g || !!s) && (React.createElement(Section, { title: '\u57F9\u517B\u6750\u6599' },
            React.createElement("div", { className: 'paper resources' },
                s?.materials.map(m => (React.createElement("div", { key: m.id },
                    m.icon && React.createElement("img", { src: m.icon }),
                    React.createElement("span", null, m.name),
                    React.createElement("b", null,
                        "\u00D7",
                        m.num)))),
                g &&
                    Object.values(g.materials)
                        .filter(Boolean)
                        .map((m, i) => (React.createElement("div", { key: i },
                        React.createElement("b", null, "\u25C7"),
                        m)))))),
        g && (React.createElement(React.Fragment, null,
            React.createElement(Lore, { title: '\u6218\u6597\u5929\u8D4B', items: g.talents }),
            React.createElement(Lore, { title: '\u56FA\u6709\u5929\u8D4B', items: g.passives }),
            React.createElement(Lore, { title: '\u547D\u4E4B\u5EA7', items: g.constellations }))),
        s && (React.createElement(React.Fragment, null,
            (!d.section || d.section === '行迹') && (React.createElement(Lore, { title: '\u884C\u8FF9', items: s.skills.map(x => ({ name: x.name, icon: x.icon, desc: [x.simple_desc], label: x.type_text + ' Lv.' + x.max_level })) })),
            (!d.section || d.section === '星魂') && React.createElement(Lore, { title: '\u661F\u9B42', items: s.eidolons.map(x => ({ name: x.name, icon: x.icon, desc: [x.effect] })) })))));
}
function Lore({ title, items }) {
    if (!items.length) {
        return null;
    }
    return (React.createElement(Section, { title: title },
        React.createElement("div", { className: 'paper lore' }, items.map((x, i) => (React.createElement("div", { key: i },
            React.createElement("span", null, x.icon ? React.createElement("img", { src: x.icon }) : String(i + 1).padStart(2, '0')),
            React.createElement("div", null,
                React.createElement("div", { className: 'row' },
                    React.createElement("h3", null, x.name),
                    x.label && React.createElement("em", null, x.label)),
                x.desc.map((p, j) => (React.createElement("p", { key: j }, clean(p)))),
                x.tableNames?.length ? React.createElement("small", null, x.tableNames.map(clean).join(' · ')) : null)))))));
}

export { Lore, AtlasCard as default };
