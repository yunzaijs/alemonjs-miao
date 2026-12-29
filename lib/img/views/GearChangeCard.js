import React from 'react';
import { Page, Face, Section } from './CardKit.js';

function GearChangeCard({ data: d }) {
    const rail = d.game === 'sr';
    const box = {
        background: rail ? '#f2f2f2' : '#f6f1e8',
        border: rail ? '2px dashed #c7c8ca' : '4px double #e0d1b8',
        padding: '8px 20px',
        borderRadius: rail ? 4 : 16,
        color: '#39475b',
        fontSize: 20
    };
    const grid = {
        display: 'grid',
        gridTemplateColumns: '1.55fr 1fr 1fr 1fr',
        textAlign: 'right',
        gap: 9,
        padding: '13px 0',
        alignItems: 'center'
    };
    const header = (React.createElement("div", { style: { ...grid, fontSize: 17, color: '#806744' } },
        React.createElement("span", { style: { textAlign: 'left' } }, "\u9879\u76EE"),
        React.createElement("span", null, "\u5F53\u524D"),
        React.createElement("span", null, "\u6362\u88C5\u540E"),
        React.createElement("span", null, "\u53D8\u5316")));
    const metric = (name, before, after, delta) => (React.createElement("div", { key: name, style: { ...grid, borderTop: '1px solid #d9d5ce' } },
        React.createElement("span", { style: { textAlign: 'left' } }, name),
        React.createElement("span", null, before),
        React.createElement("b", null, after),
        React.createElement("span", { style: { color: delta.startsWith('-') ? '#ae4e46' : '#31745c' } }, delta)));
    return (React.createElement(Page, { game: d.game, kind: 'gear-change', title: d.name + ' · 换装模拟', tag: '目标 Lv.' + d.level, uid: d.uid, hero: React.createElement(Face, { name: d.name, src: d.faceImg, star: d.rarity, game: d.game }), footer: '\u4EC5\u4F5C\u4F30\u7B97 \u00B7 \u4E0D\u6539\u5199\u9762\u677F\u6216\u5B9E\u9645\u88C5\u5907' },
        React.createElement(Section, { title: '\u66FF\u6362\u90E8\u4F4D', extra: d.swaps.length + ' 项' },
            React.createElement("div", { style: box }, d.swaps.map((s, i) => (React.createElement("div", { key: s.slot, style: { borderTop: i ? '1px solid #d9d5ce' : '', display: 'grid', gridTemplateColumns: '120px 1fr', padding: '14px 0', lineHeight: 1.5 } },
                React.createElement("div", null,
                    React.createElement("b", null, s.slot),
                    React.createElement("div", { style: { fontSize: 18, color: '#866642' } }, s.source)),
                React.createElement("div", null,
                    React.createElement("div", { style: { color: '#69717d' } }, s.before),
                    React.createElement("b", null,
                        "\u2192 ",
                        s.after))))))),
        d.passive && React.createElement("div", { style: { ...box, marginTop: 12, padding: '16px 20px', fontWeight: 600 } }, d.passive),
        React.createElement(Section, { title: '\u9762\u677F\u53D8\u5316' },
            React.createElement("div", { style: box },
                header,
                d.metrics.map(m => metric(m.name, m.before, m.after, m.delta)),
                metric(rail ? '遗器评分' : '圣遗物评分', d.score[0].toFixed(1), d.score[1].toFixed(1), (d.score[1] - d.score[0]).toFixed(1)))),
        d.hits.length > 0 && (React.createElement(Section, { title: '\u6280\u80FD\u671F\u671B\u4F24\u5BB3', extra: '\u9759\u6001\u9762\u677F' },
            React.createElement("div", { style: box },
                header,
                d.hits.map(h => metric(h.name, String(h.before), String(h.after), String(h.after - h.before)))))),
        React.createElement("div", { style: { fontSize: 18, lineHeight: 1.6, color: '#6a6770', marginTop: 16 } },
            "\u57FA\u4E8E\u516C\u5F00\u4E3B\u526F\u8BCD\u6761\u4F30\u7B97\uFF0C\u5957\u88C5\u4E0E\u88AB\u52A8\u589E\u76CA\u672A\u5B8C\u6574\u91CD\u7B97\u3002",
            !d.hits.length ? '当前技能倍率或面板数据不足，仅展示属性变化。' : '')));
}

export { GearChangeCard as default };
