import React from 'react';
import { Page, Metrics, Section, Face, Gauge, Empty } from './CardKit.js';

function GachaDetailCard({ data: { game, uid, notice, page = 1, pages = 1, analysis: a } }) {
    const max = [302, 12, 22].includes(a.gachaType) ? 80 : 90;
    return (React.createElement(Page, { game: game, title: a.gachaTypeName, tag: game === 'sr' ? '跃迁记录' : '祈愿记录', kind: 'pulls', uid: uid, meta: notice },
        React.createElement(Metrics, { items: [
                ['总抽数', a.totalCount],
                ['五星', a.fiveStarCount],
                ['四星', a.fourStarCount],
                ['已垫', a.pityCount],
                ['平均出金', a.fiveStarAvg || '—']
            ] }),
        React.createElement(Section, { title: '\u4E94\u661F\u8BB0\u5F55', extra: pages > 1 ? '第 ' + page + ' / ' + pages + ' 页' : '按时间倒序' }, a.fiveStarList.length ? (React.createElement("div", { className: 'paper track' }, a.fiveStarList.map((x, i) => (React.createElement("div", { className: 'line', key: i },
            React.createElement("time", null, x.time.slice(0, 10)),
            React.createElement(Face, { name: x.name, src: x.faceImg, game: game, star: 5 }),
            React.createElement("strong", null, x.name),
            React.createElement(Gauge, { value: x.count, max: max }),
            React.createElement("b", null,
                x.count,
                " \u62BD")))))) : (React.createElement(Empty, null, "\u6682\u65E0\u4E94\u661F\u8BB0\u5F55")))));
}

export { GachaDetailCard as default };
