import React from 'react';
import { scoreCharacterArtifacts } from '../../model/miao/artisMark.js';
import { Page, Section, Face, Empty } from './CardKit.js';

function ArtifactListCard({ data }) {
    const { avatars, game, uid } = data;
    const scored = avatars
        .filter(av => av.artifacts && av.artifacts.length > 0)
        .map(av => ({ av, score: scoreCharacterArtifacts(av) }))
        .sort((a, b) => b.score.totalMark - a.score.totalMark);
    const sr = game === 'sr', slots = sr ? ['头部', '手部', '躯干', '脚部', '位面球', '连结绳'] : ['生之花', '死之羽', '时之沙', '空之杯', '理之冠'];
    return (React.createElement(Page, { game: game, tag: '\u88C5\u5907\u8BC4\u5206', title: sr ? '遗器总览' : '圣遗物总览', uid: uid, kind: 'artifacts', footer: '\u52A0\u6743\u8BCD\u6761\u6309\u90E8\u4F4D\u6C42\u548C \u00B7 \u603B\u8BC4\u6309\u5DF2\u88C5\u5907\u90E8\u4F4D\u7684\u5E73\u5747\u8BCD\u6761\u6570\u8BA1\u7B97', compact: true },
        React.createElement(Section, { title: '\u90E8\u4F4D\u8BC4\u5206', extra: '按总分排序 · ' + scored.length + ' 位' },
            React.createElement("div", { className: 'paper matrix', style: { gridTemplateColumns: '145px repeat(' + slots.length + ', 1fr) 78px' } },
                React.createElement("strong", null, "\u89D2\u8272"),
                slots.map(s => (React.createElement("strong", { key: s }, s))),
                React.createElement("strong", null, "\u5408\u8BA1"),
                scored.map(({ av, score }) => (React.createElement(React.Fragment, { key: av.id },
                    React.createElement("div", { className: 'pair' },
                        React.createElement(Face, { name: av.name, src: av.icon, game: game }),
                        React.createElement("div", null,
                            av.name,
                            React.createElement("small", null,
                                "Lv.",
                                av.level))),
                    slots.map((s, i) => {
                        const art = av.artifacts?.find(a => Number(a.pos) === i + 1);
                        const mark = score.artifacts.find(a => Number(a.pos) === i + 1);
                        return (React.createElement("div", { key: s }, art ? (React.createElement(React.Fragment, null,
                            React.createElement(Face, { game: 'item', src: art.icon, name: s, star: art.rarity }),
                            React.createElement("small", null,
                                mark?.mark.toFixed(1),
                                " ",
                                mark?.grade.grade))) : ('—')));
                    }),
                    React.createElement("div", null,
                        React.createElement("b", null, score.totalMark.toFixed(1)),
                        React.createElement("small", null, score.grade.grade)))))),
            !scored.length && React.createElement(Empty, null, "\u6682\u65E0\u88C5\u5907\u8BB0\u5F55"))));
}

export { ArtifactListCard as default };
