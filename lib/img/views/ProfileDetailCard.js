import React from 'react';
import { scoreCharacterArtifacts } from '../../model/miao/artisMark.js';
import { Page, Face, Metrics, Section, Gear } from './CardKit.js';

function ProfileDetailCard({ data: { avatar: a, game, uid, snapshot, scene } }) {
    const sr = game === 'sr', score = scoreCharacterArtifacts(a);
    return (React.createElement(Page, { scene: scene, title: a.name, uid: uid, game: game, kind: 'detail', footer: score.artifacts.length ? '加权词条按角色权重计算 · 总评按已装备部位的平均值计算' : undefined, tag: snapshot ?? '角色面板', hero: React.createElement(Face, { name: a.name, src: a.icon, game: game, star: a.rarity }), meta: [a.element, 'Lv.' + a.level, a.cons + (sr ? '魂' : '命'), !sr && a.fetter ? '好感 ' + a.fetter : ''].filter(Boolean).join(' · ') },
        a.talent && (React.createElement(Metrics, { items: [
                [sr ? '普攻' : '普通攻击', a.talent.a],
                [sr ? '战技' : '元素战技', a.talent.e],
                [sr ? '终结技' : '元素爆发', a.talent.q]
            ] })),
        a.stats?.length ? (React.createElement(Section, { title: '\u57FA\u7840\u5C5E\u6027' },
            React.createElement("div", { className: 'paper stats' }, a.stats.map(s => (React.createElement("div", { className: 'row', key: s.key },
                React.createElement("span", null, s.name),
                React.createElement("div", null,
                    React.createElement("b", null, s.value),
                    s.base && (React.createElement("small", null,
                        s.base,
                        " ",
                        s.plus && ' + ' + s.plus))))))))) : null,
        (!!a.weapon || !!a.artifacts?.length) && (React.createElement(Section, { title: sr ? '光锥与遗器' : '武器与圣遗物', extra: a.artifacts?.length ? '加权合计 ' + score.totalMark.toFixed(1) + ' · 均值 ' + score.avgMark.toFixed(1) + ' · ' + score.grade.grade : '' },
            React.createElement("div", { className: 'paper' },
                React.createElement(Gear, { avatar: a, game: game })))),
        React.createElement("div", { className: 'relics' }, a.artifacts?.map((r, index) => {
            const sub = score.artifacts[index];
            return (React.createElement("div", { key: r.pos, className: 'paper' },
                React.createElement("div", { className: 'pair' },
                    React.createElement(Face, { square: true, name: r.name || r.setName, game: 'item', src: r.icon, star: r.rarity, mark: '+' + r.level }),
                    React.createElement("div", null,
                        React.createElement("h3", null, r.name || r.setName),
                        React.createElement("b", null,
                            r.mainName,
                            " ",
                            r.mainValue))),
                r.subStats.map((s, i) => (React.createElement("div", { className: 'row', key: i },
                    s.name,
                    React.createElement("strong", null, s.value)))),
                React.createElement("div", { className: 'row' },
                    React.createElement("small", null, r.setName),
                    React.createElement("em", null,
                        sub.mark.toFixed(1),
                        " \u00B7 ",
                        sub.grade.grade))));
        }))));
}

export { ProfileDetailCard as default };
