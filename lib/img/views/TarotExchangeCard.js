import React from 'react';
import { Page, Section, Empty } from './CardKit.js';

function TarotExchangeCard({ data: d }) {
    return (React.createElement(Page, { kind: 'tarot-exchange', title: '\u6708\u8C15\u5723\u724C\u4EA4\u6362', tag: '\u672C\u7FA4\u5339\u914D', meta: d.display, footer: '\u767B\u8BB0\u6709\u6548 30 \u5929 \u00B7 \u53EF\u968F\u65F6\u64A4\u56DE \u00B7 \u8BF7\u5728\u6E38\u620F\u5185\u786E\u8BA4' },
        React.createElement("div", { style: {
                background: 'radial-gradient(ellipse at top right,#685180,#2a233f)',
                padding: '24px 28px',
                color: '#fae7c0',
                borderRadius: 18,
                fontSize: 22,
                lineHeight: 1.8
            } },
            React.createElement("div", null,
                "\u2726 ",
                d.offer ? '声明提供 · ' + d.offer : '重复卡 · ' + (d.give.join('、') || '暂无')),
            React.createElement("div", { style: { color: '#fff' } },
                "\u5F85\u6536\u96C6 \u00B7 ",
                d.need.join('、') || '已集齐'),
            d.offer && React.createElement("div", { style: { fontSize: 17 } }, "\u6309\u63D0\u4F9B\u7684\u5361\u540D\u67E5\u627E\uFF0C\u672A\u6838\u9A8C\u662F\u5426\u6709\u91CD\u590D\u5361\u3002")),
        React.createElement(Section, { title: '可互换的群友 · ' + d.count, extra: d.label }, d.items.length ? (d.items.map(r => (React.createElement("div", { key: r.display, style: { marginBottom: 14, background: '#f6f1e8', borderRadius: 14, padding: '16px 22px', border: '2px solid #ddcfb7', fontSize: 22 } },
            React.createElement("b", { style: { color: '#424d63' } }, r.display),
            React.createElement("div", { style: { borderTop: '1px solid #e2d4c1', marginTop: 10, paddingTop: 10, display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8 } },
                React.createElement("span", { style: { color: '#946934' } }, "\u6211\u7ED9\u51FA"),
                React.createElement("span", null, r.give.join('、')),
                React.createElement("span", { style: { color: '#526c80' } }, "\u6211\u6362\u56DE"),
                React.createElement("span", null, r.receive.join('、'))))))) : (React.createElement(Empty, null, d.reason)))));
}

export { TarotExchangeCard as default };
