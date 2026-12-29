import React from 'react';
import { Page, Section } from './CardKit.js';

function TheaterStageCard({ data: d }) {
    return (React.createElement(Page, { title: '\u5E7B\u60F3\u771F\u5883\u5267\u8BD7', tag: '\u821E\u53F0\u8D44\u6599', kind: 'theater-stage', meta: d.month.slice(0, 4) + ' 年 ' + Number(d.month.slice(4)) + ' 月', footer: 'Nanoka \u00B7 \u5F53\u671F\u6700\u9AD8\u96BE\u5EA6\u654C\u4EBA\u9884\u89C8' },
        React.createElement("div", { style: {
                padding: 24,
                borderRadius: '14px 56px 14px 14px',
                background: 'radial-gradient(ellipse at top left,#744673,transparent 65%),linear-gradient(145deg,#352045,#21203d)',
                color: '#fbf0df'
            } },
            React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #c3a78177', paddingBottom: 17 } },
                React.createElement("b", { style: { fontSize: 29, color: '#ffedc3' } }, "\u2726 \u9996\u9886\u821E\u53F0"),
                React.createElement("span", { style: { fontSize: 19, color: '#eed6a4' } },
                    "\u6700\u9AD8\u96BE\u5EA6 \u00B7 \u6863\u4F4D ",
                    d.difficulty)),
            d.rows
                .filter(r => !r.challenge)
                .map(r => (React.createElement("div", { key: r.act, style: {
                    display: 'grid',
                    gridTemplateColumns: '100px 1fr 74px',
                    alignItems: 'center',
                    gap: 16,
                    padding: '23px 0',
                    borderBottom: '1px solid #ffffff23',
                    fontSize: 23,
                    lineHeight: 1.6
                } },
                React.createElement("b", { style: { fontSize: 21, color: '#eecf94' } }, r.title),
                React.createElement("b", { style: { color: '#fffaf1' } }, r.enemies.join('、')),
                React.createElement("span", { style: { fontSize: 20, textAlign: 'right' } },
                    "Lv.",
                    r.level))))),
        d.rows.some(r => r.challenge) && (React.createElement(Section, { title: '\u5723\u724C\u6311\u6218', extra: '\u7279\u6B8A\u821E\u53F0' }, d.rows
            .filter(r => r.challenge)
            .map(r => (React.createElement("div", { key: r.act, style: {
                border: '4px double #ddcdb5',
                borderRadius: 15,
                background: '#f6f1e8',
                marginTop: 12,
                padding: '18px 22px',
                color: '#39475b',
                fontSize: 22,
                lineHeight: 1.65
            } },
            React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', color: '#896640', paddingBottom: 6 } },
                React.createElement("b", null,
                    r.title,
                    " \u00B7 \u7B2C ",
                    r.act,
                    " \u5E55"),
                React.createElement("b", null,
                    "Lv.",
                    r.level)),
            r.enemies.join('、'))))))));
}

export { TheaterStageCard as default };
