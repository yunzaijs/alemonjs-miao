import React from 'react';
import { Page, Section } from './CardKit.js';

const GS_TALENT_MATERIALS = [
    { name: '自由', region: '蒙德', domain: '忘却之峡', week: 1, type: 'talent' },
    { name: '抗争', region: '蒙德', domain: '忘却之峡', week: 2, type: 'talent' },
    { name: '诗文', region: '蒙德', domain: '忘却之峡', week: 3, type: 'talent' },
    { name: '繁荣', region: '璃月', domain: '太山府', week: 1, type: 'talent' },
    { name: '勤劳', region: '璃月', domain: '太山府', week: 2, type: 'talent' },
    { name: '黄金', region: '璃月', domain: '太山府', week: 3, type: 'talent' },
    { name: '浮世', region: '稻妻', domain: '菫色之庭', week: 1, type: 'talent' },
    { name: '风雅', region: '稻妻', domain: '菫色之庭', week: 2, type: 'talent' },
    { name: '天光', region: '稻妻', domain: '菫色之庭', week: 3, type: 'talent' },
    { name: '诤言', region: '须弥', domain: '昏识塔', week: 1, type: 'talent' },
    { name: '巧思', region: '须弥', domain: '昏识塔', week: 2, type: 'talent' },
    { name: '笃行', region: '须弥', domain: '昏识塔', week: 3, type: 'talent' },
    { name: '公平', region: '枫丹', domain: '苍白的遗荣', week: 1, type: 'talent' },
    { name: '正义', region: '枫丹', domain: '苍白的遗荣', week: 2, type: 'talent' },
    { name: '秩序', region: '枫丹', domain: '苍白的遗荣', week: 3, type: 'talent' },
    { name: '竞争', region: '纳塔', domain: '荣花之期', week: 1, type: 'talent' },
    { name: '燃焰', region: '纳塔', domain: '荣花之期', week: 2, type: 'talent' },
    { name: '冲突', region: '纳塔', domain: '荣花之期', week: 3, type: 'talent' }
];
const GS_WEAPON_MATERIALS = [
    { name: '高塔孤王', region: '蒙德', domain: '塞西莉亚苗圃', week: 1, type: 'weapon' },
    { name: '凛风奔狼', region: '蒙德', domain: '塞西莉亚苗圃', week: 2, type: 'weapon' },
    { name: '狮牙斗士', region: '蒙德', domain: '塞西莉亚苗圃', week: 3, type: 'weapon' },
    { name: '孤云寒林', region: '璃月', domain: '震雷连山密宫', week: 1, type: 'weapon' },
    { name: '雾海云间', region: '璃月', domain: '震雷连山密宫', week: 2, type: 'weapon' },
    { name: '漆黑陨铁', region: '璃月', domain: '震雷连山密宫', week: 3, type: 'weapon' },
    { name: '鸣神御灵', region: '稻妻', domain: '砂流之庭', week: 1, type: 'weapon' },
    { name: '今昔剧画', region: '稻妻', domain: '砂流之庭', week: 2, type: 'weapon' },
    { name: '远海夷地', region: '稻妻', domain: '砂流之庭', week: 3, type: 'weapon' },
    { name: '绿洲花园', region: '须弥', domain: '有顶塔', week: 1, type: 'weapon' },
    { name: '纯圣露滴', region: '须弥', domain: '有顶塔', week: 2, type: 'weapon' },
    { name: '烈日威权', region: '须弥', domain: '有顶塔', week: 3, type: 'weapon' },
    { name: '悠古弦音', region: '枫丹', domain: '深潮的余响', week: 1, type: 'weapon' },
    { name: '纯露之心', region: '枫丹', domain: '深潮的余响', week: 2, type: 'weapon' },
    { name: '纯圣之泪', region: '枫丹', domain: '深潮的余响', week: 3, type: 'weapon' },
    { name: '炽热之心', region: '纳塔', domain: '焰色的记忆', week: 1, type: 'weapon' },
    { name: '夜风呢喃', region: '纳塔', domain: '焰色的记忆', week: 2, type: 'weapon' },
    { name: '圣灵之纪', region: '纳塔', domain: '焰色的记忆', week: 3, type: 'weapon' }
];
const WEEK_LABELS = {
    1: '周一/周四',
    2: '周二/周五',
    3: '周三/周六',
    0: '周日 (全部可刷)'
};
const DAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const REGION_COLORS = {
    蒙德: '#5ec4b6',
    璃月: '#c6923a',
    稻妻: '#b47cc6',
    须弥: '#7cb342',
    枫丹: '#42a5f5',
    纳塔: '#ef5350'
};
function getMaterialWeek(weekday) {
    if (weekday === 0) {
        return 0;
    }
    return ((weekday - 1) % 3) + 1;
}
function groupByRegion(talents, weapons) {
    const regionOrder = ['蒙德', '璃月', '稻妻', '须弥', '枫丹', '纳塔'];
    const map = new Map();
    for (const r of regionOrder) {
        map.set(r, { region: r, talents: [], weapons: [] });
    }
    for (const t of talents) {
        map.get(t.region)?.talents.push(t);
    }
    for (const w of weapons) {
        map.get(w.region)?.weapons.push(w);
    }
    return regionOrder.map(r => map.get(r)).filter(g => g.talents.length > 0 || g.weapons.length > 0);
}
function MaterialCard({ data }) {
    const week = getMaterialWeek(data.weekday);
    const isSunday = data.weekday === 0;
    const dayText = DAY_LABELS[data.weekday] ?? '未知';
    const talents = isSunday ? GS_TALENT_MATERIALS : GS_TALENT_MATERIALS.filter(m => m.week === week);
    const weapons = isSunday ? GS_WEAPON_MATERIALS : GS_WEAPON_MATERIALS.filter(m => m.week === week);
    const groups = groupByRegion(talents, weapons);
    return (React.createElement(Page, { kind: 'domains', title: data.dayLabel + '素材', tag: '\u79D8\u5883\u8F6E\u6362', meta: dayText + ' · ' + (isSunday ? '全部开放' : WEEK_LABELS[week]) },
        React.createElement(Section, { title: '\u53EF\u6311\u6218\u79D8\u5883', extra: '\u5929\u8D4B\u57F9\u517B / \u6B66\u5668\u7A81\u7834' }, groups.map(g => (React.createElement("div", { key: g.region, className: 'paper region' },
            React.createElement("strong", { style: { background: REGION_COLORS[g.region] } }, g.region),
            [g.talents, g.weapons].map((items, i) => (React.createElement("div", { key: i },
                React.createElement("small", null, items[0]?.domain || '—'),
                React.createElement("b", null, items.map(x => x.name).join(' · ')))))))))));
}

export { MaterialCard as default };
