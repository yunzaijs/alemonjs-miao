import React from 'react';
import { Page, Metrics, Section } from './CardKit.js';
import { modes } from '../../model/miao/zzzRank.js';

const date = (sec) => new Date((sec + 28800) * 1000).toISOString().slice(0, 10).replaceAll('-', '.');
function ZzzRankCard({ data: d }) {
    const [name, rule] = modes[d.mode];
    const period = d.end ? (d.start ? date(d.start) + ' — ' + date(d.end) : '截至 ' + date(d.end)) : '赛季独立统计';
    return (React.createElement(Page, { game: 'zzz', kind: 'challenges', title: name + ' · 本群排名', tag: '\u7FA4\u5185\u6311\u6218', meta: period, footer: '\u4EC5\u7EDF\u8BA1\u672C\u7FA4\u4E3B\u52A8\u63D0\u4EA4\u7684\u6210\u7EE9 \u00B7 \u53EF\u968F\u65F6\u64A4\u56DE' },
        React.createElement(Metrics, { items: [
                ['参与人数', d.total],
                ['我的排名', d.mine ? '第 ' + d.mine.rank + ' 名' : '未提交'],
                ['我的成绩', d.mine?.label ?? '—']
            ] }),
        React.createElement(Section, { title: '\u6311\u6218\u699C', extra: rule },
            React.createElement("div", { style: { background: '#101111', border: '3px solid #444', borderRadius: 20, padding: 14 } },
                !d.total && (React.createElement("div", { style: { padding: 35, textAlign: 'center', fontSize: 24, lineHeight: 2 } },
                    "\u6682\u65E0\u672C\u7FA4\u6210\u7EE9",
                    React.createElement("br", null),
                    React.createElement("b", { style: { color: '#ffdf00' } },
                        " /\u7EDD\u533A\u96F6",
                        name,
                        "\u63D0\u4EA4\u6392\u540D "))),
                d.rows.map((r, i) => (React.createElement("div", { key: i, style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                        padding: '15px 20px',
                        marginTop: i ? 9 : 0,
                        borderRadius: 12,
                        background: r.mine ? '#413b18' : '#252626',
                        border: r.mine ? '2px solid #ffdf00' : '2px solid transparent'
                    } },
                    React.createElement("b", { style: {
                            background: r.rank <= 3 ? '#ffdf00' : '#454646',
                            color: r.rank <= 3 ? '#111' : 'white',
                            padding: '5px 0',
                            width: 62,
                            textAlign: 'center',
                            fontSize: 28,
                            borderRadius: 8,
                            transform: 'skewX(-7deg)'
                        } }, String(r.rank).padStart(2, '0')),
                    React.createElement("div", { style: { fontSize: 24, flex: 1 } },
                        "UID \u00B7\u00B7\u00B7\u00B7 ",
                        r.suffix,
                        r.mine && React.createElement("b", { style: { fontSize: 18, color: '#ffdf00', marginLeft: 12 } }, "\u6211")),
                    React.createElement("div", { style: { textAlign: 'right' } },
                        React.createElement("b", { style: { fontSize: 28, color: '#ffdf00' } }, r.label),
                        r.detail && React.createElement("div", { style: { color: '#ddd', fontSize: 19 } }, r.detail))))))),
        React.createElement("div", { style: { marginTop: 20, fontSize: 20, color: '#ccc' } }, "\u63D0\u4EA4\u540E\u516C\u5F00\u6210\u7EE9\u4E0E UID \u672B\u56DB\u4F4D\u3002\u518D\u6B21\u63D0\u4EA4\u4F1A\u66FF\u6362\u672C\u4EBA\u5728\u672C\u699C\u7684\u8BB0\u5F55\u3002")));
}

export { ZzzRankCard as default };
