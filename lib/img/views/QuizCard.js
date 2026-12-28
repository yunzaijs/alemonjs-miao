import React from 'react';
import { Page, Section } from './CardKit.js';
import { rules } from '../../model/miao/quiz.js';

function QuizCard({ data: d }) {
    const rail = d.game === 'sr', help = d.status === '帮助';
    const gold = rail ? '#af7014' : '#906842';
    const panel = {
        background: rail ? '#f1f2f4' : '#f7f2ea',
        border: rail ? '2px dashed #c7c9cd' : '4px double #ddceb6',
        borderRadius: rail ? 4 : 15,
        color: '#354053',
        padding: 23
    };
    return (React.createElement(Page, { game: d.game, kind: 'trivia', title: help ? '猜角色 · 玩法说明' : d.mode, tag: d.status, meta: help ? '角色资料库 · 四选一' : d.answer ? '本题已结束' : '出图时剩余 ' + d.seconds + ' 秒 · 单选' }, help ? (React.createElement(Section, { title: '\u7B54\u9898\u89C4\u5219', extra: '\u539F\u795E / \u661F\u7A79\u94C1\u9053' },
        React.createElement("div", { style: { ...panel, fontSize: 23, lineHeight: 1.6 } }, rules.map((x, i) => (React.createElement("div", { key: i, style: { display: 'flex', gap: 16, padding: '12px 0' } },
            React.createElement("b", { style: { color: gold } },
                "0",
                i + 1),
            x)))))) : (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { ...panel, textAlign: 'center', padding: '36px 26px', fontSize: 31, fontWeight: 700, lineHeight: 1.5, overflowWrap: 'anywhere' } }, d.clue),
        React.createElement(Section, { title: d.answer ? d.status : '选择角色', extra: d.answer ? '答案 · ' + d.answer : '点击消息下方的字母作答' },
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14 } }, d.options.map((x, i) => (React.createElement("div", { key: i, style: { ...panel, display: 'flex', alignItems: 'center', gap: 17, background: d.answer === x ? '#ffe4a2' : panel.background } },
                React.createElement("b", { style: { color: gold, fontSize: 31 } }, 'ABCD'[i]),
                React.createElement("strong", { style: { fontSize: 25, overflowWrap: 'anywhere' } }, x)))))),
        d.hint && (React.createElement(Section, { title: d.answer ? '角色资料' : '提示' },
            React.createElement("div", { style: { ...panel, fontSize: 24, lineHeight: 1.5 } }, d.hint)))))));
}

export { QuizCard as default };
