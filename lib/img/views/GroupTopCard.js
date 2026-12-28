import { criticalStats } from '../../model/miao/profileRank.js';
import React from 'react';
import { scoreCharacterArtifacts } from '../../model/miao/artisMark.js';
import { Page, Face, Metrics, Section, Gear } from './CardKit.js';

const TYPE_LABELS = {
    mark: '圣遗物评分',
    crit: '双暴'
};
function GroupTopCard({ data }) {
    const { avatar, game, uid, type } = data;
    const artScore = scoreCharacterArtifacts(avatar);
    const typeLabel = TYPE_LABELS[type] ?? type;
    const consLabel = game === 'sr' ? '星魂' : '命座';
    const { critRate, critDmg, crit } = criticalStats(avatar);
    return (React.createElement(Page, { title: avatar.name, game: game, uid: uid, kind: 'champion', footer: '\u699C\u9996\u6309\u63D0\u4EA4\u65F6\u7684\u5206\u6570\u786E\u5B9A \u00B7 \u914D\u88C5\u6765\u81EA\u5F53\u524D\u5C55\u793A\u67DC', tag: '群内最强 · ' + (game === 'sr' && type === 'mark' ? '遗器评分' : typeLabel), meta: 'Lv.' + avatar.level + ' · ' + avatar.element + ' · ' + consLabel + ' ' + avatar.cons },
        React.createElement("div", { className: 'laurel' },
            React.createElement(Face, { game: game, name: avatar.name, src: avatar.icon, star: avatar.rarity }),
            React.createElement("b", null,
                "NO. ",
                data.rank || 1)),
        React.createElement(Metrics, { items: [
                ['提交时分数', data.submitted === undefined ? '—' : data.submitted.toFixed(1) + (type === 'crit' ? '%' : '')],
                ['当前加权合计', artScore.artifacts.length ? artScore.totalMark.toFixed(1) + ' · ' + artScore.grade.grade : '—'],
                ['当前双暴合计', crit === undefined ? '—' : crit.toFixed(1) + '%']
            ] }),
        React.createElement(Section, { title: '\u5F53\u524D\u914D\u88C5', extra: crit === undefined ? '双暴数据不完整' : '暴击率 ' + critRate + '% · 暴击伤害 ' + critDmg + '%' },
            React.createElement("div", { className: 'paper' },
                React.createElement(Gear, { avatar: avatar, game: game })))));
}

export { GroupTopCard as default };
