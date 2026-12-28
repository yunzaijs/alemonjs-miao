import React from 'react';
import { Page, Section, Empty } from './CardKit.js';

function Clock() {
    return (React.createElement("svg", { className: 'clock', viewBox: '0 0 20 20', width: '17', height: '17', stroke: 'currentColor', strokeWidth: '1.8', fill: 'none' },
        React.createElement("circle", { cx: '10', cy: '10', r: '8' }),
        React.createElement("path", { d: 'M10 5v5h5' })));
}
function CalendarCard({ data: d }) {
    const sr = d.game === 'sr', z = d.game === 'zzz', rows = d.rows.flat();
    const pools = rows.filter(a => a.type === 'character' || a.type === 'weapon');
    const events = rows.filter(a => !pools.includes(a));
    const cell = (a, i) => (React.createElement("div", { className: 'event ' + (a.isActive ? 'ongoing' : 'later'), key: i },
        React.createElement("div", { className: 'pair' },
            a.icon && React.createElement("img", { src: a.icon }),
            React.createElement("div", null,
                React.createElement("h3", null, a.title),
                React.createElement("small", null, a.label))),
        React.createElement("b", null,
            React.createElement(Clock, null),
            " ",
            a.remaining)));
    return (React.createElement(Page, { game: d.game, title: '\u6D3B\u52A8\u65E5\u5386', tag: d.now?.split(' ')[0] || '日程', kind: 'calendar', compact: true, footer: '米游社公告 · ' + d.now },
        React.createElement("div", { className: 'paper planner' },
            !!pools.length && (React.createElement(Section, { title: z ? '调频' : sr ? '活动跃迁' : '活动祈愿', extra: pools.length + ' 期' },
                React.createElement("div", { className: 'wishes' }, pools.map((p, i) => (React.createElement("div", { key: i, className: 'wish' },
                    React.createElement("h3", null, p.title),
                    React.createElement("b", null,
                        React.createElement(Clock, null),
                        " ",
                        p.remaining),
                    p.banner ? React.createElement("img", { src: p.banner }) : p.icon ? React.createElement("img", { className: 'wish-icon', src: p.icon }) : null,
                    React.createElement("small", null, p.label))))))),
            !!events.length && React.createElement(Section, { title: '\u6D3B\u52A8\u4E00\u89C8' }, events.map(cell)),
            !!d.abyssRows?.length && React.createElement(Section, { title: '\u5468\u671F\u6311\u6218' }, d.abyssRows.map(cell)),
            !rows.length && !d.abyssRows?.length && React.createElement(Empty, null, "\u6682\u65E0\u6D3B\u52A8\u516C\u544A")),
        !!d.dateList.length && !!rows.length && (React.createElement(Section, { title: '\u65E5\u7A0B\u603B\u89C8' },
            React.createElement("div", { className: 'paper dates' },
                React.createElement("div", { className: 'date-head' }, d.dateList.flatMap(m => m.dates.map(t => (React.createElement("span", { key: m.month + '-' + t.day, className: d.nowDate === t.day ? 'today' : '' },
                    t.day,
                    React.createElement("small", null, t.weekday)))))),
                d.rows.map((r, i) => (React.createElement("div", { className: 'time-lane', key: i }, r.map((a, j) => (React.createElement("div", { key: j, style: { left: a.left + '%', width: a.width + '%' }, className: 'lane-' + a.type }, a.title)))))),
                React.createElement("i", { style: { left: d.nowLeft + '%' } }))))));
}

export { CalendarCard as default };
