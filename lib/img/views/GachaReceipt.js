import React from 'react';
import { Page, Metrics, Section } from './CardKit.js';

function GachaReceipt({ data: d }) {
    const rail = d.game === 'sr';
    const sum = (key) => d.rows.reduce((n, r) => n + r[key], 0);
    const grid = {
        display: 'grid',
        gridTemplateColumns: '2fr repeat(3,1fr)',
        textAlign: 'right',
        alignItems: 'center',
        padding: '19px 21px',
        fontSize: 22
    };
    return (React.createElement(Page, { game: d.game, kind: 'gacha-receipt', title: (rail ? '跃迁' : '祈愿') + '记录更新', uid: d.uid, tag: d.archive ? '历史导入' : '官方链接', meta: sum('added') ? '已合并到当前角色存档' : '没有新增记录，已保留原存档', footer: '\u4EC5\u7EDF\u8BA1\u5F53\u524D\u7528\u6237\u7ED1\u5B9A\u7684\u6E38\u620F\u89D2\u8272 \u00B7 \u8BB0\u5F55\u6309\u5361\u6C60\u4E0E ID \u53BB\u91CD' },
        React.createElement(Metrics, { items: [
                [d.archive ? '本批记录' : '本次读取', sum('received')],
                ['新增记录', sum('added')],
                ['累计抽数', sum('total')]
            ] }),
        React.createElement(Section, { title: '\u5206\u6C60\u660E\u7EC6', extra: d.archive ? '历史记录合并' : '官方接口可查范围' },
            React.createElement("div", { className: 'paper' },
                React.createElement("div", { style: { ...grid, color: '#806b52', background: '#e1cead44', fontSize: 19 } },
                    React.createElement("span", { style: { textAlign: 'left' } }, "\u5361\u6C60"),
                    React.createElement("span", null, "\u8BFB\u53D6"),
                    React.createElement("span", null, "\u65B0\u589E"),
                    React.createElement("span", null, "\u7D2F\u8BA1")),
                d.rows.map(r => (React.createElement("div", { key: r.name, style: { ...grid, borderTop: '1px solid #927c581f' } },
                    React.createElement("b", { style: { textAlign: 'left' } }, r.name),
                    React.createElement("span", null, r.received),
                    React.createElement("b", { style: { color: r.added ? '#338167' : '#888' } }, r.added ? '+' + r.added : '0'),
                    React.createElement("b", null, r.total)))))),
        React.createElement(Section, { title: '\u8BB0\u5F55\u8BF4\u660E' },
            React.createElement("div", { className: 'paper', style: { padding: 20, fontSize: 20, lineHeight: 1.7 } },
                "\u672C\u6B21\u91CD\u590D ",
                sum('received') - sum('added'),
                " \u6761\u3002",
                d.archive ? '导入不改变已有链接授权。' : '链接授权最多保留 24 小时。',
                "\u53EF\u7528\u4E0B\u65B9\u6309\u94AE\u67E5\u770B\u7D2F\u8BA1\u7EDF\u8BA1\u548C\u89D2\u8272\u6C60\u660E\u7EC6\u3002"))));
}

export { GachaReceipt as default };
