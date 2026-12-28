import React from 'react';
import { Page, Face, Metrics, Section, Gauge } from './CardKit.js';

function formatActiveDay(num) {
    if (!num) {
        return '';
    }
    const year = Math.floor(num / 365);
    const month = Math.floor((num % 365) / 30.41);
    const day = Math.floor((num % 365) % 30.41);
    let msg = '';
    if (year > 0) {
        msg += `${year}年`;
    }
    if (month > 0) {
        msg += `${month}个月`;
    }
    if (day > 0) {
        msg += `${day}天`;
    }
    return msg;
}
const CHEST_MAP = [
    { key: 'commonChest', title: '普通', max: 2807 },
    { key: 'exquisiteChest', title: '精致', max: 1245 },
    { key: 'preciousChest', title: '珍贵', max: 638 },
    { key: 'luxuriousChest', title: '华丽', max: 282 },
    { key: 'magicChest', title: '奇馈', max: 145 }
];
const STAT_ITEMS = [
    { key: 'chestCount', label: '开启战利品' },
    { key: 'challengeProgress', label: '忘却之庭' },
    { key: 'buddies', label: '已获邦布' },
    { key: 'wayPoint', label: '锚点' },
    { key: 'avatar5', label: '五星角色' },
    { key: 'goldCount', label: '金卡总数' }
];
function UidCard({ data }) {
    const { game, stats, avatars, exploration } = data;
    const zzz = game === 'zzz';
    const sr = game === 'sr';
    const label = zzz ? '代理人' : '角色';
    const chests = CHEST_MAP.filter(c => stats[c.key] !== undefined);
    const extra = STAT_ITEMS.filter(s => stats[s.key] !== undefined && stats[s.key] !== '');
    const name = zzz ? '绳匠' : sr ? '开拓者' : '旅行者';
    return (React.createElement(Page, { game: game, title: React.createElement(React.Fragment, null,
            data.nickname || name,
            " ",
            data.level > 0 && React.createElement("em", null,
                "Lv.",
                data.level)), tag: name + '档案', kind: 'account', uid: data.uid, hero: data.playerIcon ? (React.createElement(Face, { src: data.playerIcon, name: name, game: 'user' })) : (React.createElement("span", { className: 'sigil' }, data.nickname?.slice(0, 1) || name.slice(0, 1))), footer: formatActiveDay(stats.activeDay) },
        React.createElement(Metrics, { items: [
                ['活跃天数', stats.activeDay],
                ['已获' + label, stats.avatar],
                ['达成成就', stats.achievement]
            ] }),
        extra.length > 0 && (React.createElement("div", { className: 'minis' }, extra.map(s => (React.createElement("div", { key: s.key },
            React.createElement("b", null, stats[s.key]),
            s.label))))),
        avatars.length > 0 && (React.createElement(Section, { title: '我的' + label, extra: '共 ' + avatars.length + ' 位' },
            React.createElement("div", { className: 'roster' }, avatars.map(a => (React.createElement("div", { key: a.id },
                React.createElement(Face, { game: game, src: a.icon, name: a.name, star: a.rarity, mark: zzz ? (a.rarity >= 5 ? 'S' : 'A') : a.cons + (sr ? '魂' : '命') }),
                React.createElement("b", null, a.name),
                React.createElement("small", null,
                    "Lv.",
                    a.level,
                    " ",
                    zzz && ' · ' + a.cons + '影'))))))),
        exploration.length > 0 && (React.createElement(Section, { title: zzz ? '区域收集' : '世界探索' },
            React.createElement("div", { className: 'areas' }, exploration.map((a, i) => (React.createElement("div", { key: i },
                React.createElement("div", { className: 'row' },
                    React.createElement("strong", null, a.name),
                    React.createElement("b", null,
                        a.pct,
                        "%")),
                React.createElement(Gauge, { value: a.pct }))))))),
        chests.length > 0 && (React.createElement(Section, { title: '\u5B9D\u7BB1\u6536\u96C6' },
            React.createElement("div", { className: 'paper minis' }, chests.map(c => (React.createElement("div", { key: c.key },
                React.createElement("b", null, stats[c.key]),
                c.title)))))),
        !data.isSelfCk && React.createElement("p", { className: 'note' }, "\u7ED1\u5B9A\u7C73\u6E38\u793E\u8D26\u53F7\u540E\u53EF\u67E5\u770B\u66F4\u5B8C\u6574\u7684\u8BB0\u5F55")));
}

export { UidCard as default };
