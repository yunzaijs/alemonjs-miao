import React from 'react';
import { Page, Face, Section, Empty } from './CardKit.js';

function RankListCard({ data: d }) {
    const mark = d.type === 'mark';
    return (React.createElement(Page, { title: d.charName, hero: React.createElement(Face, { src: d.faceImg, name: d.charName, game: d.game }), tag: '\u7FA4\u5185\u6392\u884C\u699C', kind: 'league', footer: '/' + (d.game === 'sr' ? '星铁' : '原神') + d.charName + '提交排名　公开 UID 和分数 · 退出排名可撤回', game: d.game, meta: [d.charElement, mark ? (d.game === 'sr' ? '遗器评分' : '圣遗物评分') : '双暴'].filter(Boolean).join(' · ') },
        React.createElement(Section, { title: mark ? '加权词条合计' : '暴击率与暴击伤害之和', extra: '展示 ' + d.entries.length + ' 人' }, d.entries.length ? (React.createElement("div", { className: 'paper' }, d.entries.map(r => (React.createElement("div", { className: 'line', key: r.uid },
            React.createElement("strong", { className: 'medal', "data-place": r.rank }, r.rank),
            React.createElement("span", null,
                "UID ",
                r.uid),
            React.createElement("b", null,
                r.score.toFixed(1),
                mark ? ' 分' : '%')))))) : (React.createElement(Empty, null, "\u6682\u65E0\u4E0A\u699C\u8BB0\u5F55")))));
}

export { RankListCard as default };
