import React from 'react';
import { getGrade } from '../../model/miao/artisMark.js';
import { Page, Face, Section, Empty } from './CardKit.js';

function RankListCard({ data: d }) {
    const mark = d.type === 'mark';
    return (React.createElement(Page, { title: d.charName, hero: React.createElement(Face, { name: d.charName, game: d.game }), tag: '\u7FA4\u5185\u6392\u884C\u699C', kind: 'league', game: d.game, meta: [d.charElement, mark ? (d.game === 'sr' ? '遗器评分' : '圣遗物评分') : '双暴'].filter(Boolean).join(' · ') },
        React.createElement(Section, { title: '\u7FA4\u5185\u6392\u540D', extra: d.entries.length + ' 人参与' }, d.entries.length ? (React.createElement("div", { className: 'paper' }, d.entries.map(r => (React.createElement("div", { className: 'line', key: r.uid },
            React.createElement("strong", { className: 'medal', "data-place": r.rank }, r.rank),
            React.createElement("span", null,
                "UID ",
                r.uid),
            mark && React.createElement("em", null, getGrade(r.score / 5).grade),
            React.createElement("b", null,
                r.score,
                " ",
                mark ? '分' : '%')))))) : (React.createElement(Empty, null, "\u6682\u65E0\u4E0A\u699C\u8BB0\u5F55")))));
}

export { RankListCard as default };
