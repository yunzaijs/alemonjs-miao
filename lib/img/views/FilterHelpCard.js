import React from 'react';
import { Page, Section } from './CardKit.js';

function filterExamples(rail) {
    return rail
        ? [
            { label: '量子巡猎', command: '/星铁角色筛选 量子 巡猎', desc: '属性与命途同时满足' },
            { label: '属性排序', command: '/星铁角色筛选 雷 量子 五星', desc: '先显示雷属性，再显示量子属性' },
            { label: '追加角色', command: '/星铁角色筛选 巡猎 +景元', desc: '在巡猎角色之外单独加入景元' },
            { label: '角色顺序', command: '/星铁角色筛选 希儿 景元', desc: '按角色名的输入顺序排列' }
        ]
        : [
            { label: '元素排序', command: '/原神角色筛选 水 火 五星', desc: '先显示水元素，再显示火元素，均为五星' },
            { label: '追加角色', command: '/原神角色筛选 璃月 火 +枫原万叶', desc: '在璃月火元素角色之外单独加入枫原万叶' },
            { label: '主词条', command: '/原神角色筛选 充能沙 雷伤杯', desc: '按沙、杯、冠各部位的最高权重筛选，保留并列' },
            { label: '体系与功能', command: '/原神角色筛选 夜魂 治疗', desc: '按天赋与被动描述推断，实际效果以游戏为准' },
            { label: '指定次序', command: '/原神角色筛选 胡桃 行秋 夜兰', desc: '按输入顺序显示，支持已设置的角色别名' }
        ];
}
function FilterHelpCard({ rail, examples }) {
    return (React.createElement(Page, { game: rail ? 'sr' : 'gs', title: '\u89D2\u8272\u7B5B\u9009', tag: '\u56FE\u9274\u6307\u5357', meta: '\u516C\u5F00\u8D44\u6599 \u00B7 \u65E0\u9700\u767B\u5F55', kind: 'filter-help', footer: '\u672B\u5C3E\u6DFB\u52A0\u300C\u7B2C2\u9875\u300D\u67E5\u770B\u540E\u7EED\u7ED3\u679C' },
        React.createElement(Section, { title: '\u7EC4\u5408\u6761\u4EF6', extra: '\u6761\u4EF6\u4E4B\u95F4\u7528\u7A7A\u683C\u5206\u9694' },
            React.createElement("div", { style: { background: rail ? '#31333a' : '#384862', color: '#fff', borderRadius: rail ? 4 : 15, padding: 22, fontSize: 21, lineHeight: 1.8 } },
                "\u540C\u7C7B\u6761\u4EF6\u6EE1\u8DB3\u4EFB\u610F\u4E00\u9879\uFF0C\u8DE8\u7C7B\u522B\u6761\u4EF6\u540C\u65F6\u6EE1\u8DB3\u3002",
                React.createElement("br", null),
                "\u6309\u8F93\u5165\u5148\u540E\u5206\u7EC4\uFF0C\u7EC4\u5185\u4FDD\u7559\u56FE\u9274\u987A\u5E8F\u3002",
                React.createElement("br", null),
                "\u7528 +\u89D2\u8272\u540D \u8FFD\u52A0\u89D2\u8272\uFF0C\u91CD\u590D\u547D\u4E2D\u53EA\u5C55\u793A\u4E00\u6B21\u3002")),
        React.createElement(Section, { title: '\u6307\u4EE4\u793A\u4F8B', extra: rail ? '属性 · 命途 · 星级' : '地区 · 元素 · 武器 · 星级' }, examples.map(x => (React.createElement("div", { key: x.command, style: {
                padding: 19,
                marginBottom: 13,
                background: rail ? '#efeff1' : '#f6f1e8',
                border: rail ? '2px dashed #cbcbd0' : '4px double #e0d1b8',
                borderRadius: rail ? 4 : 15
            } },
            React.createElement("b", { style: { fontSize: 23, color: '#39475b' } }, x.command),
            React.createElement("div", { style: { fontSize: 19, color: '#766650', marginTop: 8 } }, x.desc)))))));
}

export { FilterHelpCard as default, filterExamples };
