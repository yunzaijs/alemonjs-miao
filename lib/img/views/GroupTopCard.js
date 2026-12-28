import React from 'react';
import { scoreCharacterArtifacts } from '../../model/miao/artisMark.js';
import { Page, Face, Metrics, Section, Gear } from './CardKit.js';

const TYPE_LABELS = {
    mark: '圣遗物评分',
    crit: '双爆'
};
function GroupTopCard({ data }) {
    const { avatar, game, uid, type } = data;
    const artScore = scoreCharacterArtifacts(avatar);
    const typeLabel = TYPE_LABELS[type] ?? type;
    const consLabel = game === 'sr' ? '星魂' : '命座';
    let critRate = 0;
    let critDmg = 0;
    if (avatar.stats) {
        for (const stat of avatar.stats) {
            if (stat.key === 'critRate' || stat.name === '暴击率') {
                critRate = parseFloat(stat.value.replace('%', '')) || 0;
            }
            if (stat.key === 'critDmg' || stat.name === '暴击伤害') {
                critDmg = parseFloat(stat.value.replace('%', '')) || 0;
            }
        }
    }
    return (React.createElement(Page, { title: avatar.name, game: game, uid: uid, kind: 'champion', tag: '群内最强 · ' + (game === 'sr' && type === 'mark' ? '遗器评分' : typeLabel), meta: 'Lv.' + avatar.level + ' · ' + avatar.element + ' · ' + consLabel + ' ' + avatar.cons },
        React.createElement("div", { className: 'laurel' },
            React.createElement(Face, { game: game, name: avatar.name, src: avatar.icon, star: avatar.rarity }),
            React.createElement("b", null,
                "NO. ",
                data.rank || 1)),
        React.createElement(Metrics, { items: [
                ['装备评分', artScore.totalMark + ' · ' + artScore.grade.grade],
                ['双暴', Math.round((critRate + critDmg) * 10) / 10 + '%']
            ] }),
        React.createElement(Section, { title: '\u914D\u88C5\u8BB0\u5F55', extra: '暴击率 ' + critRate + '% · 暴击伤害 ' + critDmg + '%' },
            React.createElement("div", { className: 'paper' },
                React.createElement(Gear, { avatar: avatar, game: game })))));
}

export { GroupTopCard as default };
