import React from 'react';
import { Page, Face, Section } from './CardKit.js';

const num = (n) => n.toLocaleString('en-US');
function GrowthCard({ data: d, face, example, mode, origin }) {
    const sr = d.game === 'sr';
    return (React.createElement(Page, { game: d.game, title: d.name, kind: 'growth', tag: origin?.personal ? '展示柜差额' : example ? '养成计算示例' : '养成计算', meta: mode === 'talent'
            ? origin?.personal
                ? '天赋差额 · 当前等级 ' + d.from[0]
                : '仅计算天赋 · 假设已完成角色突破'
            : '角色等级  ' + d.from[0] + (d.promoted[0] ? '+' : '') + ' → ' + d.to[0] + (d.promoted[1] ? '+' : ''), hero: React.createElement(Face, { game: d.game, name: d.name, src: face }), footer: '\u6309\u6574\u7EA7\u8BA1\u7B97 \u00B7 \u7A81\u7834\u4E34\u754C\u7B49\u7EA7\u6309\u6280\u80FD\u6240\u9700\u6700\u4F4E\u9636\u6BB5\u8BA1' },
        React.createElement("style", null, '.growth .paper{padding:20px 24px}.growth .steps{display:flex;text-align:center;justify-content:space-around}.growth .steps>div{flex:1;border-left:1px solid #8883}.growth .steps>div:first-child{border:0}.growth .steps strong{display:block;font-size:26px;margin-top:6px}.growth .cost{display:flex;align-items:center;gap:12px;padding:8px 4px;border-bottom:1px solid #8882;font-size:22px}.growth .cost b{margin-left:auto;font-size:26px}.growth .cost img{width:46px;height:46px;object-fit:contain}.growth .note{font-size:19px;margin-top:12px;opacity:.8}.growth .cost:last-child{border:none}'),
        React.createElement(Section, { title: '\u57F9\u517B\u76EE\u6807' },
            React.createElement("div", { className: 'paper' },
                React.createElement("div", { className: 'steps', style: d.labels.length > 6 ? { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', rowGap: 14 } : undefined }, d.labels.map((l, i) => mode && (i === 1 || (i === 0 && mode === 'talent')) ? null : (React.createElement("div", { key: l },
                    l,
                    React.createElement("strong", null,
                        d.from[i],
                        i === 0 && d.promoted[0] ? '+' : '',
                        " \u2192 ",
                        d.to[i],
                        i === 0 && d.promoted[1] ? '+' : ''))))),
                d.stageRange && React.createElement("div", { className: 'note' }, "\u672A\u6307\u5B9A\u6280\u80FD\u7B49\u7EA7\uFF0C\u6309\u8D77\u70B9\u4E0E\u76EE\u6807\u664B\u9636\u9636\u6BB5\u7684\u6280\u80FD\u4E0A\u9650\u8BA1\u7B97\u3002"),
                origin && React.createElement("div", { className: 'note' }, origin.notice),
                example && (React.createElement("div", { className: 'note' },
                    example,
                    React.createElement("br", null),
                    "\u6309\u4E0A\u65B9\u987A\u5E8F\u586B\u5199\u76EE\u6807\u7B49\u7EA7\uFF0C\u6216\u8F93\u5165\u300C\u5F53\u524D\u7B49\u7EA7 \u5230 \u76EE\u6807\u7B49\u7EA7\u300D\u3002")))),
        React.createElement(Section, { title: d.promotionOnly ? '角色晋阶' : sr ? '晋阶与行迹' : mode === 'talent' ? '天赋升级' : '突破与天赋', extra: sr ? d.traceScope : '系列数量按低阶到高阶排列' },
            React.createElement("div", { className: 'paper' },
                mode !== 'talent' && (!sr || d.exp > 0) && (React.createElement("div", { className: 'cost' },
                    "\u89D2\u8272\u7ECF\u9A8C",
                    React.createElement("b", null, num(d.exp)))),
                React.createElement("div", { className: 'cost' },
                    d.promotionOnly ? '晋阶信用点' : sr ? '晋阶与行迹信用点' : mode === 'talent' ? '天赋升级摩拉' : '升级、突破与天赋摩拉',
                    React.createElement("b", null, num(sr ? d.money : d.totalMora))),
                !sr && d.exp > 0 && (React.createElement("div", { className: 'cost' },
                    "\u5927\u82F1\u96C4\u7684\u7ECF\u9A8C",
                    React.createElement("b", null,
                        "\u7EA6 ",
                        num(d.books),
                        " \u672C"))),
                d.rows.map(x => (React.createElement("div", { key: x.name, className: 'cost' },
                    x.icon && React.createElement("img", { src: x.icon }),
                    " ",
                    x.name,
                    x.series ? '系列' : '',
                    React.createElement("b", null, x.counts.join(' / '))))),
                React.createElement("div", { className: 'note' }, mode === 'talent' && !origin?.personal
                    ? '按三项天赋从 1 级起算，未扣除背包库存。'
                    : sr
                        ? d.promotionOnly
                            ? '仅计晋阶费用，不含经验消耗的货币和行迹。'
                            : '未计额外能力、属性节点、经验消耗的货币及背包库存。'
                        : '按整级差额估算，未扣除背包库存。'))),
        !mode && (!sr || d.gear.some(Boolean)) && (React.createElement(Section, { title: d.labels[1] + '经验', extra: '\u6309\u661F\u7EA7\u4EFB\u9009\u4E00\u5217' },
            React.createElement("div", { className: 'paper steps' }, d.gear.map((v, i) => (React.createElement("div", { key: i },
                i + 3,
                " \u661F",
                React.createElement("strong", null, num(v))))))))));
}

export { GrowthCard as default };
