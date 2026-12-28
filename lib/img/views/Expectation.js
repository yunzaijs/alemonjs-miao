import React from 'react';
import { Page, Section } from './CardKit.js';
import { percent } from '../../model/miao/expectation.js';

function Expectation({ data: d }) {
    const rail = d.game === 'sr', p = d.pool, focus = d.rows[d.index];
    const gold = rail ? '#b97817' : '#93693b';
    const panel = {
        background: rail ? '#f1f2f4' : '#f7f2ea',
        border: rail ? '2px dashed #c6c7ca' : '4px double #ddceb6',
        borderRadius: rail ? 4 : 15,
        padding: '8px 20px',
        color: '#354053'
    };
    const prefix = d.copies ? d.copies - 1 + ' 命 + ' : '';
    return (React.createElement(Page, { game: d.game, kind: 'forecast', title: prefix + p.name + '期望', tag: '\u672C\u5730\u6A21\u578B', meta: p.name + '已垫 ' + d.pity + ' 抽 · ' + (d.guaranteed ? '下个五星必出目标' : '普通状态') },
        React.createElement("div", { style: { ...panel, display: 'flex', padding: '24px 0', textAlign: 'center' } }, [
            ['可用抽数', d.budget],
            [prefix + focus.title + ' 达成率', percent(focus.chance)],
            ['平均所需抽数', focus.mean.toFixed(1)]
        ].map(([k, v], i) => (React.createElement("div", { key: k, style: { flex: 1, borderLeft: i ? '1px solid #cfc8bd' : '', fontSize: 20 } },
            React.createElement("b", { style: { display: 'block', fontSize: 37, color: i === 1 ? gold : '#333c50' } }, v),
            k)))),
        React.createElement(Section, { title: '\u76EE\u6807\u8FBE\u6210\u6982\u7387', extra: d.copies ? '每行含角色 ' + (d.copies - 1) + ' 命' : '从未持有目标开始' },
            React.createElement("div", { style: panel }, [['目标', '达成率', '平均抽数', '50% 所需', '90% 所需'], ...d.rows.map(x => [x.title, percent(x.chance), x.mean.toFixed(1), x.median, x.safe])].map((row, i) => (React.createElement("div", { key: i, style: { padding: '13px 8px', background: i === d.index + 1 ? '#fff' : '', borderBottom: '1px solid #d8d4cd' } },
                React.createElement("div", { style: { display: 'grid', alignItems: 'center', gridTemplateColumns: '1fr 1.25fr 1fr 1fr 1fr', fontSize: i ? 23 : 19, textAlign: 'right' } }, row.map((cell, j) => (React.createElement("b", { key: j, style: { color: j === 1 ? gold : undefined, textAlign: j ? 'right' : 'left' } }, cell)))),
                !!i && (React.createElement("div", { style: { height: 6, marginTop: 10, borderRadius: 4, background: '#dedbd5' } },
                    React.createElement("div", { style: { height: '100%', borderRadius: 4, background: rail ? '#efb546' : '#c2a06e', width: d.rows[i - 1].chance * 100 + '%' } })))))))),
        React.createElement(Section, { title: '\u4F30\u7B97\u6761\u4EF6', extra: '\u975E\u5B98\u65B9\u6982\u7387' },
            React.createElement("div", { style: { ...panel, lineHeight: 1.75, fontSize: 20, padding: 18 } },
                p.name,
                "\u4E94\u661F\u57FA\u7840\u7387 ",
                percent(p.base),
                "\uFF0C\u7B2C ",
                p.soft,
                " \u62BD\u8D77\u6BCF\u62BD\u589E\u52A0 ",
                Math.round(p.step * 100),
                " \u4E2A\u767E\u5206\u70B9\uFF0C\u6700\u8FDF ",
                p.hard,
                " \u62BD\u3002\u666E\u901A\u4E94\u661F\u6309 ",
                percent(p.rate),
                ' ',
                "\u547D\u4E2D\u76EE\u6807\uFF0C\u672A\u547D\u4E2D\u5219\u4E0B\u4E00\u6B21\u5FC5\u51FA\u3002",
                d.copies ? '角色按零垫抽、普通状态和 55% 命中率另计。' : '',
                React.createElement("div", null, "50% \u548C 90% \u5217\u4E3A\u7D2F\u8BA1\u8FBE\u6210\u6982\u7387\u8FBE\u5230\u76F8\u5E94\u6C34\u5E73\u7684\u6700\u5C11\u62BD\u6570\u3002")))));
}

export { Expectation as default };
