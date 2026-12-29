import React from 'react';
import { Page, Face, clean, Section } from './CardKit.js';
import { growAttrName, ELEM_CN, WEAPON_CN } from '../../model/miao/gsData.js';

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
        d.training && (React.createElement(React.Fragment, null,
            ['晋阶与周本', '行迹材料', '常规掉落'].map((title, i) => {
                const groups = d.training;
                const materials = i === 0 ? [...groups[0], ...groups[3], ...groups[4]] : groups[i === 1 ? 2 : 1];
                return (React.createElement(Section, { key: title, title: title, extra: i ? '低阶 → 高阶' : d.section === '全行迹材料' ? '含额外能力与属性节点' : '不含额外能力与属性节点' },
                    React.createElement("div", { className: 'paper', style: { display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14 } }, materials.map(x => (React.createElement("div", { key: x.id, style: { textAlign: 'center', padding: '8px 0' } },
                        x.icon ? (React.createElement("img", { style: { width: 66, height: 66, margin: '0 auto 6px', objectFit: 'contain' }, src: x.icon })) : (React.createElement("div", { style: { height: 66, lineHeight: '66px', marginBottom: 6, color: '#a68b60', fontSize: 30 } }, "\u25C7")),
                        React.createElement("div", { style: { fontSize: 18, lineHeight: 1.5 } }, x.name),
                        React.createElement("b", { style: { fontSize: 30, color: '#956626' } },
                            "\u00D7",
                            x.num),
                        d.section === '全行迹材料' && React.createElement("div", { style: { fontSize: 16, color: '#675c50' } }, x.extra ? '其中解锁 ×' + x.extra : '仅晋阶')))))));
            }),
            React.createElement("div", { style: { fontSize: 17, color: '#625b55', marginTop: 18 } }, "\u542B\u89D2\u8272\u664B\u9636\u6750\u6599\uFF0C\u65E0\u9700\u91CD\u590D\u76F8\u52A0\u3002\u672A\u8BA1\u7ECF\u9A8C\u3001\u4FE1\u7528\u70B9\u548C\u80CC\u5305\u5E93\u5B58\u3002"))),
        (!d.section || d.section === '培养材料') && (!!g || !!s) && (React.createElement(Section, { title: s ? '角色晋阶材料' : '培养材料', extra: s ? '各阶段合计' : undefined },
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
                        d.materialIcons?.[m] ? React.createElement("img", { src: d.materialIcons[m] }) : React.createElement("b", null, "\u25C7"),
                        m)))))),
        g && (React.createElement(React.Fragment, null,
            React.createElement(Lore, { title: '\u6218\u6597\u5929\u8D4B', items: g.talents }),
            React.createElement(Lore, { title: '\u56FA\u6709\u5929\u8D4B', items: g.passives }),
            React.createElement(Lore, { title: '\u547D\u4E4B\u5EA7', items: g.constellations }))),
        s && (React.createElement(React.Fragment, null,
            (!d.section || d.section === '行迹') && (React.createElement(Lore, { title: '\u884C\u8FF9', items: s.skills.map(x => ({ name: x.name, icon: x.icon, desc: x.simple_desc ? [x.simple_desc] : [], label: x.type_text + ' Lv.' + x.max_level })) })),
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
                x.desc.map((p, j) => {
                    const lines = clean(p).split('\n');
                    if (!lines.some(line => line.includes(' · 欢愉万相★'))) {
                        return React.createElement("p", { key: j }, clean(p));
                    }
                    return lines.map((line, k) => {
                        const end = line.indexOf('：');
                        return end > 0 && line.includes(' · 欢愉万相★') ? (React.createElement("div", { key: j + '-' + k, style: { marginTop: 14 } },
                            React.createElement("small", null, line.slice(0, end)),
                            React.createElement("p", null, line.slice(end + 1)))) : (React.createElement("p", { key: j + '-' + k }, line));
                    });
                }),
                x.tableNames?.length ? React.createElement("small", null, x.tableNames.map(clean).join(' · ')) : null)))))));
}

export { Lore, AtlasCard as default };
