import React from 'react';
import { Page, Section, Metrics } from './CardKit.js';
import { panelSkills } from '../../model/miao/zzzPanel.js';

const gold = '#ffe100';
const box = { background: '#303133', borderRadius: 15, padding: '14px 18px', color: '#fafafa', fontSize: 22 };
const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const grid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 };
const stats = (arr) => arr.map(x => x.name + ' ' + x.value).join(' ');
function icon(src) {
    return src.startsWith('data:image/') ? (React.createElement("img", { src: src, style: { width: 82, height: 82, objectFit: 'contain', borderRadius: 12, background: '#191a1c' } })) : null;
}
function ZzzPanelCard({ data: d }) {
    const p = d.panel, damage = d.kind.endsWith('伤害'), disks = d.kind === '驱动盘';
    return (React.createElement(Page, { game: 'zzz', kind: 'challenges', title: d.title, tag: d.page + ' / ' + d.pages, meta: (d.isPublic ? 'Enka 公开展柜 · UID ' : 'UID ') + d.uid + ' · ' + (p ? p.camp : d.isPublic ? '展示角色' : '我的代理人'), footer: d.scores
            ? '社区评分 · 每盘最高 55 分 · 词条次数 × 权重 · 缺项不评总等级'
            : d.kind === '满层伤害'
                ? '普通形态 · 同级弱点非失衡 · 单项冰伤，未含异常与未列出的增益'
                : damage && d.kind !== '伤害'
                    ? '同级弱点模拟 · 缺失穿透按 0 · 不含角色被动、增伤和队伍效果'
                    : d.isPublic
                        ? damage
                            ? '公开数据估算 · 不含增伤、敌方防抗、失衡与战斗增益'
                            : 'Enka 公开数据 · 装备与属性为估算值，仅计常驻二件套效果'
                        : damage
                            ? '面板攻击力 × 单项倍率 · 不含增伤、敌方防抗、失衡与战斗增益'
                            : '米游社 · 当前登录角色' },
        !p && (React.createElement(Section, { title: d.kind === '展柜' ? '展示中的代理人' : '面板列表', extra: d.isPublic ? '发送 /绝区零公开角色名面板 ' + d.uid : '发送 /绝区零角色名面板' },
            React.createElement("div", { style: grid }, d.agents.map(a => (React.createElement("div", { key: a.id, style: { ...box, ...row, justifyContent: 'flex-start' } },
                icon(a.icon),
                React.createElement("div", null,
                    React.createElement("b", { style: { fontSize: 26 } }, a.name),
                    React.createElement("div", { style: { color: gold, fontSize: 20 } },
                        "Lv.",
                        a.level || '—',
                        " \u5F71\u753B ",
                        a.rank || '—'),
                    React.createElement("div", { style: { fontSize: 18, color: '#ccc' } }, a.camp)))))),
            !d.agents.length && React.createElement("div", { style: box }, "\u5F53\u524D\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u4EE3\u7406\u4EBA"))),
        p && (React.createElement(React.Fragment, null,
            React.createElement("div", { style: { ...box, ...row, marginTop: 16, borderLeft: '7px solid ' + gold } },
                icon(d.agents[0].icon),
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("b", { style: { fontSize: 28 } }, p.full || p.name),
                    React.createElement("div", { style: { color: gold } },
                        "Lv.",
                        p.level || '—',
                        " \u5F71\u753B ",
                        p.rank || '—')),
                icon(d.weaponIcon),
                React.createElement("div", null,
                    React.createElement("b", null, p.weapon?.name ?? '暂无音擎信息'),
                    p.weapon && (React.createElement("div", { style: { color: gold } },
                        "Lv.",
                        p.weapon.level || '—',
                        " ",
                        p.weapon.star || '—',
                        " \u661F")))),
            d.scores ? (React.createElement(React.Fragment, null,
                React.createElement(Metrics, { items: [
                        [d.scores.valid === 6 ? '总分' : '有效盘小计', d.scores.valid ? d.scores.sum.toFixed(1) : '—'],
                        ['有效盘', d.scores.valid + ' / 6'],
                        ['总评级', d.scores.grade]
                    ] }),
                React.createElement(Section, { title: '\u9A71\u52A8\u76D8\u8BC4\u5206', extra: d.scores.key }, d.scores.rows.map(({ slot, disk, score }) => (React.createElement("div", { key: slot, style: { ...box, marginBottom: 10, borderLeft: '5px solid ' + (score ? gold : '#777') } },
                    React.createElement("div", { style: row },
                        React.createElement("b", null,
                            React.createElement("span", { style: { color: gold } },
                                "0",
                                slot,
                                " "),
                            disk?.name ?? '暂无驱动盘'),
                        React.createElement("b", { style: { color: gold } }, score ? score.score.toFixed(1) + ' / 55  ·  ' + score.grade : disk ? '资料不足' : '—')),
                    disk && (React.createElement("div", { style: { ...row, fontSize: 20, color: '#ccc' } },
                        React.createElement("span", null,
                            "+",
                            disk.level,
                            " \u00B7 ",
                            stats(disk.main)),
                        React.createElement("span", null, score ? '有效词条 ' + score.count.toFixed(2) : ''))),
                    score && (React.createElement("div", { style: { ...grid, fontSize: 19, marginTop: 8, gap: 6 } }, score.detail.map((t, i) => (React.createElement("div", { key: i, style: { ...row, padding: '4px 9px', background: '#202124', borderRadius: 6, color: t.w ? '#fafafa' : '#aaa' } },
                        React.createElement("span", null,
                            t.name,
                            " ",
                            t.value),
                        React.createElement("b", null,
                            t.n,
                            " \u00D7 ",
                            t.w)))))))))))) : damage ? (React.createElement(React.Fragment, null,
                React.createElement(Metrics, { items: ['攻击力', '暴击率', '暴击伤害'].map(n => [n, p.properties.find(x => x.name === n)?.value ?? '—']) }),
                React.createElement(Section, { title: d.kind === '满层伤害' ? '满层冰伤模拟' : d.kind === '伤害' ? '直伤估算' : '同级目标模拟', extra: '基础倍率版 ' + d.version },
                    d.note && React.createElement("div", { style: box }, d.note),
                    d.hits.map((h, i) => (React.createElement("div", { key: i, style: { ...box, marginBottom: 8 } },
                        React.createElement("div", { style: { ...row, fontSize: 19, color: '#cacbcc' } },
                            React.createElement("span", null, h.section),
                            React.createElement("span", null,
                                h.label,
                                " ",
                                h.rate)),
                        React.createElement("b", null, h.title),
                        React.createElement("div", { style: { ...row, marginTop: 6 } },
                            React.createElement("span", null,
                                "\u672A\u66B4\u51FB ",
                                h.base),
                            React.createElement("span", null,
                                "\u66B4\u51FB ",
                                h.crit),
                            React.createElement("b", { style: { color: gold } },
                                "\u671F\u671B ",
                                h.mean)))))))) : (React.createElement(React.Fragment, null,
                !disks && (React.createElement(React.Fragment, null,
                    React.createElement(Section, { title: '\u57FA\u7840\u5C5E\u6027' },
                        React.createElement("div", { style: grid }, p.properties.map(x => (React.createElement("div", { style: { ...box, ...row }, key: x.name },
                            React.createElement("span", null, x.name),
                            React.createElement("b", { style: { color: gold } }, x.value))))),
                        !p.properties.length && React.createElement("div", { style: box }, "\u6682\u65E0\u5C5E\u6027\u6570\u636E")),
                    React.createElement(Section, { title: '\u6280\u80FD\u7B49\u7EA7' },
                        React.createElement("div", { style: { ...box, ...row } }, panelSkills(p).map(x => (React.createElement("div", { style: { textAlign: 'center', fontSize: 19 }, key: x.name },
                            x.name,
                            React.createElement("div", { style: { color: gold, fontSize: 28 } }, x.level || '—')))))))),
                React.createElement(Section, { title: '\u9A71\u52A8\u76D8', extra: p.disks.length + ' / 6' },
                    React.createElement("div", { style: { ...grid, gridTemplateColumns: disks ? '1fr' : '1fr 1fr' } }, [1, 2, 3, 4, 5, 6].map(n => {
                        const item = p.disks.find(x => Number(x.slot) === n);
                        return (React.createElement("div", { style: box, key: n },
                            React.createElement("div", { style: row },
                                React.createElement("b", null,
                                    React.createElement("span", { style: { color: gold } },
                                        "0",
                                        n,
                                        " "),
                                    item?.name ?? '暂无数据'),
                                item && React.createElement("span", null,
                                    "+",
                                    item.level || '—')),
                            item && React.createElement("div", { style: { color: gold, fontSize: 20 } }, stats(item.main)),
                            item && disks && React.createElement("div", { style: { color: '#ccc', fontSize: 19, marginTop: 5 } }, stats(item.subs))));
                    })))))))));
}

export { ZzzPanelCard as default };
