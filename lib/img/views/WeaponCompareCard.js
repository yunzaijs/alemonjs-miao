import React from 'react';
import { Page, Face, Section } from './CardKit.js';

function WeaponCompareCard({ data: d }) {
    const row = {
        display: 'grid',
        gridTemplateColumns: '2fr 1.25fr 1fr 1fr',
        alignItems: 'center',
        padding: '14px 0',
        textAlign: 'right',
        fontSize: 21,
        gap: 8
    };
    const difference = (value) => {
        if (!d.current) {
            return '—';
        }
        const delta = (value / d.current - 1) * 100;
        if (delta !== 0 && Math.abs(delta) < 0.05) {
            return delta > 0 ? '+<0.1%' : '−<0.1%';
        }
        return (delta > 0 ? '+' : '') + delta.toFixed(1) + '%';
    };
    return (React.createElement(Page, { game: 'gs', kind: 'weapon-compare', title: d.name + ' · 武器对比', tag: d.type + ' · 目标 Lv.' + d.level, uid: d.uid, hero: React.createElement(Face, { name: d.name, src: d.faceImg, star: d.rarity, game: 'gs' }), footer: '\u516C\u5F00\u5C55\u793A\u67DC \u00B7 \u5355\u4EBA\u671F\u671B\u4F24\u5BB3\u4F30\u7B97' },
        React.createElement(Section, { title: d.title, extra: '技能 ' + d.index + ' / ' + d.skills },
            React.createElement("div", { style: {
                    background: 'linear-gradient(110deg,#34445e,#516483)',
                    borderRadius: 15,
                    padding: '20px 25px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: '#fff',
                    fontSize: 22
                } },
                React.createElement("span", null,
                    "\u5F53\u524D\u88C5\u5907 ",
                    d.weapon),
                React.createElement("b", { style: { fontSize: 30, color: '#f5dca2' } }, d.current))),
        React.createElement(Section, { title: '满级' + d.type + ' · ' + d.total + ' 把', extra: d.page + ' / ' + d.pages + ' 页' },
            React.createElement("div", { style: { border: '4px double #ded1bc', borderRadius: 15, background: '#f6f1e8', color: '#39475b', padding: '0 22px 18px' } },
                React.createElement("div", { style: { ...row, color: '#866c46', fontSize: 18 } },
                    React.createElement("span", { style: { textAlign: 'left' } }, "\u6B66\u5668\u540D\u79F0"),
                    React.createElement("span", null, "\u526F\u5C5E\u6027"),
                    React.createElement("span", null, "\u7CBE\u4E00\u4F30\u7B97"),
                    React.createElement("span", null, "\u7CBE\u4E00\u53D8\u5316")),
                d.items.map(x => (React.createElement("div", { key: x.name, style: { ...row, borderTop: '1px solid #dbd4c6' } },
                    React.createElement("div", { style: { textAlign: 'left' } },
                        React.createElement("b", { style: { fontSize: 17, color: x.star === 5 ? '#aa722d' : '#736287' } },
                            x.star,
                            "\u2605 "),
                        x.name,
                        x.current ? '  ◆' : '',
                        React.createElement("div", { style: { height: 5, marginTop: 8, background: '#e6ddd0' } },
                            React.createElement("div", { style: { height: 5, width: (100 * x.one) / Math.max(1, d.top) + '%', background: '#c6a16b' } }))),
                    React.createElement("span", { style: { fontSize: 18, color: '#725c40' } }, x.bonus),
                    React.createElement("b", null,
                        x.one,
                        x.five !== undefined && x.one !== x.five && React.createElement("div", { style: { fontSize: 16, color: '#946224' } },
                            "\u7CBE\u4E94 ",
                            x.five)),
                    React.createElement("span", { style: { color: x.one >= d.current ? '#287968' : '#a34c39' } }, difference(x.one))))),
                React.createElement("div", { style: { fontSize: 17, lineHeight: 1.65, color: '#786345', marginTop: 10 } },
                    "\u25C6 \u5F53\u524D\u540C\u540D\u6B66\u5668 \u6309\u7CBE\u4E00\u6392\u5E8F\uFF0C\u53D8\u5316\u76F8\u5BF9\u5F53\u524D\u88C5\u5907\u3002",
                    React.createElement("br", null),
                    "\u8BA1\u5165\u57FA\u7840\u653B\u51FB\u3001\u526F\u5C5E\u6027\u548C\u90E8\u5206\u6280\u80FD\u589E\u4F24\u3002\u4EC5\u6807\u51FA\u53EF\u8BA1\u7B97\u4E14\u6709\u53D8\u5316\u7684\u7CBE\u4E94\u7ED3\u679C\uFF0C\u672A\u5B8C\u6574\u8BA1\u5165\u6B66\u5668\u88AB\u52A8\u3002")))));
}

export { WeaponCompareCard as default };
