import React from 'react';
import { Page, Face, Section, Gauge, Empty } from './CardKit.js';

function EquipmentUsageCard({ data: d }) {
    const blocks = [
        { title: '武器使用率', items: d.weapons },
        { title: '圣遗物套装使用率', items: d.sets }
    ];
    if (d.setsFirst) {
        blocks.reverse();
    }
    return (React.createElement(Page, { kind: 'equipment-usage', title: d.name + ' · 配装统计', tag: '\u89D2\u8272\u56FE\u9274', hero: React.createElement(Face, { name: d.name, src: d.faceImg, star: d.star }), meta: [d.version, d.update].filter(Boolean).join(' · '), footer: 'Lelaer \u793E\u533A\u6837\u672C \u00B7 \u4F7F\u7528\u7387\u4EC5\u4F9B\u53C2\u8003' }, blocks.map(({ title, items }) => (React.createElement(Section, { key: title, title: title, extra: '角色样本 ' + d.count.toLocaleString('zh-CN') }, items.length ? (React.createElement("div", { style: { background: '#f5efe6', border: '2px solid #dfd3bd', borderRadius: 15, padding: '4px 22px' } }, items.map((item, i) => (React.createElement("div", { key: item.name, style: {
            display: 'grid',
            gridTemplateColumns: '36px 74px 1fr 88px',
            gap: 12,
            alignItems: 'center',
            padding: '14px 0',
            borderTop: i ? '1px solid #e6dac8' : ''
        } },
        React.createElement("b", { style: { fontSize: 22, color: i < 3 ? '#a47741' : '#87878d' } }, String(i + 1).padStart(2, '0')),
        React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } }, item.icons.length ? (item.icons.map((src, n) => (React.createElement("img", { key: n, src: src, style: { width: item.icons.length > 1 ? 43 : 60, height: 60, objectFit: 'contain', marginLeft: n ? -10 : 0 } })))) : (React.createElement("span", { style: { fontSize: 32, color: '#bd9e6f' } }, "\u2726"))),
        React.createElement("div", null,
            React.createElement("b", { style: { fontSize: item.name.length > 17 ? 18 : 21, color: '#414d64' } }, item.name),
            React.createElement("div", { style: { marginTop: 8 } },
                React.createElement(Gauge, { value: item.rate }))),
        React.createElement("b", { style: { textAlign: 'right', color: '#825f3c', fontSize: 24 } },
            item.rate,
            "%")))))) : (React.createElement(Empty, null, "\u6682\u65E0\u8BE5\u9879\u6837\u672C")))))));
}

export { EquipmentUsageCard as default };
