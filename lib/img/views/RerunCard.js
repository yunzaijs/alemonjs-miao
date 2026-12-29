import React from 'react';
import { Page, Metrics, Section, Face } from './CardKit.js';
import { waitLabel, spanLabel, localDate, gapLabel } from '../../model/miao/rerun.js';

function RerunCard({ data: d, faces }) {
    const sr = d.game === 'sr';
    const accent = sr ? '#9b6211' : '#906641';
    const one = d.single;
    const face = (i) => React.createElement(Face, { game: d.game, name: d.entries[i].name, star: d.star, src: faces[i], square: sr || d.equipment });
    const panel = {
        background: sr ? '#f2f3f5' : '#f8f3eb',
        border: sr ? '2px dashed #c4c9d0' : '4px double #dfcfb6',
        borderRadius: sr ? 4 : 16,
        padding: '6px 20px',
        color: '#364152'
    };
    const row = { display: 'flex', gap: 14, alignItems: 'center', padding: '16px 0', fontSize: 21 };
    const note = '普通活动池 · 不含集录 · 连续开放合并为一次，首次收录不计复刻';
    return (React.createElement(Page, { game: d.game, kind: 'trivia', title: d.title, tag: sr ? '跃迁档案' : '祈愿档案', meta: '档案截至 ' + d.through + ' · 计算日 ' + d.asOf + (d.scope ? ' · ' + d.scope : ''), hero: one ? face(0) : undefined, footer: note }, one ? (React.createElement(React.Fragment, null,
        React.createElement(Metrics, { items: [
                [d.kind, d.star + ' 星'],
                ['复刻次数', one.count],
                ['距最近结束', waitLabel(one.wait)]
            ] }),
        React.createElement(Section, { title: '\u5386\u6B21\u5F00\u653E', extra: d.label },
            React.createElement("div", { style: panel }, d.spans.map((s, i) => (React.createElement("div", { key: s.from, style: { ...row, borderTop: i ? '1px solid #d8d5cf' : '' } },
                React.createElement("b", { style: { width: 168, color: accent, fontSize: 19 } }, spanLabel(s)),
                React.createElement("div", { style: { flex: 1 } },
                    localDate(s.from),
                    " \u81F3 ",
                    localDate(s.to)),
                React.createElement("b", { style: { fontSize: 20 } }, gapLabel(s)))))),
            React.createElement("div", { style: { fontSize: 19, marginTop: 14 } }, "\u95F4\u9694\u4ECE\u4E0A\u6B21\u7ED3\u675F\u7B97\u5230\u672C\u6B21\u5F00\u59CB\uFF0C\u6309\u6EE1 24 \u5C0F\u65F6\u8BA1\u4E00\u5929\u3002")))) : (React.createElement(Section, { title: (d.stats ? '按复刻次数' : '按距结束天数') + ' · ' + d.total + ' 项', extra: d.label },
        React.createElement("div", { style: panel },
            d.entries.map((x, i) => (React.createElement("div", { key: x.name, style: { ...row, borderTop: i ? '1px solid #d8d5cf' : '' } },
                React.createElement("b", { style: { width: 35, color: accent, textAlign: 'center' } }, d.offset + i + 1),
                face(i),
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("strong", { style: { fontSize: 24, overflowWrap: 'anywhere' } }, x.name),
                    React.createElement("div", { style: { fontSize: 18, marginTop: 5 } },
                        x.latest.last,
                        " \u00B7 ",
                        localDate(x.latest.to),
                        " \u7ED3\u675F")),
                React.createElement("div", { style: { textAlign: 'right', minWidth: 130 } },
                    React.createElement("b", { style: { fontSize: 26, color: accent } }, d.stats ? x.count + ' 次' : waitLabel(x.wait)),
                    React.createElement("div", { style: { fontSize: 18, marginTop: 4 } }, d.stats ? (x.wait === null ? '档案开放期' : '已过 ' + waitLabel(x.wait)) : '复刻 ' + x.count + ' 次'))))),
            !d.entries.length && React.createElement("div", { style: { padding: 25 } }, "\u6CA1\u6709\u5339\u914D\u7684\u5DF2\u5F00\u8BB0\u5F55"))))));
}

export { RerunCard as default };
