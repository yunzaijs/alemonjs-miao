import React from 'react';
import { Page, Metrics, Section, Gauge, Face } from './CardKit.js';

function TrainingStatCard({ data }) {
    const { avatars, game, uid, nickname } = data;
    const total = avatars.length;
    const star5 = avatars.filter(a => a.rarity === 5).length;
    const star4 = avatars.filter(a => a.rarity === 4).length;
    const maxLevel = avatars.filter(a => a.level >= (game === 'sr' ? 80 : 90)).length;
    const maxCons = avatars.filter(a => a.cons >= 6).length;
    const levelBuckets = [
        ...(game === 'sr'
            ? [{ label: '80', count: maxLevel }]
            : [
                { label: '90', count: maxLevel },
                { label: '80-89', count: avatars.filter(a => a.level >= 80 && a.level < 90).length }
            ]),
        { label: '70-79', count: avatars.filter(a => a.level >= 70 && a.level < 80).length },
        { label: '60-69', count: avatars.filter(a => a.level >= 60 && a.level < 70).length },
        { label: '<60', count: avatars.filter(a => a.level < 60).length }
    ];
    const consBuckets = [0, 1, 2, 3, 4, 5, 6].map(c => ({
        label: `${game === 'sr' ? '星魂' : '命座'}${c}`,
        count: avatars.filter(a => a.cons === c).length
    }));
    const elemCounts = {};
    for (const av of avatars) {
        elemCounts[av.element] = (elemCounts[av.element] ?? 0) + 1;
    }
    const maxBucketVal = Math.max(...levelBuckets.map(b => b.count), 1);
    const maxConsVal = Math.max(...consBuckets.map(b => b.count), 1);
    const consLabel = game === 'sr' ? '星魂' : '命座';
    const sorted = [...avatars].sort((a, b) => {
        if (b.level !== a.level) {
            return b.level - a.level;
        }
        return b.cons - a.cons;
    });
    return (React.createElement(Page, { game: game, kind: 'training', title: '\u7EC3\u5EA6\u7EDF\u8BA1', tag: '\u517B\u6210\u8BB0\u5F55', uid: uid, meta: nickname },
        React.createElement(Metrics, { items: [
                ['角色', total],
                ['五星', star5],
                ['四星', star4],
                ['满级', maxLevel],
                ['满' + consLabel, maxCons]
            ] }),
        React.createElement("div", { className: 'charts' }, [levelBuckets, consBuckets].map((bucket, i) => (React.createElement(Section, { key: i, title: i ? consLabel + '分布' : '等级分布' },
            React.createElement("div", { className: 'paper' }, bucket.map(b => (React.createElement("div", { className: 'bar', key: b.label },
                React.createElement("span", null, b.label),
                React.createElement(Gauge, { value: b.count, max: i ? maxConsVal : maxBucketVal }),
                React.createElement("b", null, b.count))))))))),
        React.createElement(Section, { title: '\u5C5E\u6027\u5206\u5E03' },
            React.createElement("div", { className: 'tags' }, Object.entries(elemCounts).map(([k, n]) => (React.createElement("em", { key: k },
                k,
                " \u00B7 ",
                n))))),
        React.createElement(Section, { title: '\u57F9\u517B\u660E\u7EC6', extra: '\u7B49\u7EA7 / \u5F3A\u5316 / \u88C5\u5907' },
            React.createElement("div", { className: 'paper' }, sorted.map(a => (React.createElement("div", { key: a.id, className: 'line' },
                React.createElement(Face, { name: a.name, game: game, src: a.icon, star: a.rarity }),
                React.createElement("div", null,
                    React.createElement("strong", null, a.name),
                    a.talent && (React.createElement("small", null,
                        a.talent.a,
                        " / ",
                        a.talent.e,
                        " / ",
                        a.talent.q))),
                React.createElement("div", null,
                    React.createElement("b", null,
                        "Lv.",
                        a.level),
                    game === 'gs' && a.fetter > 0 && React.createElement("small", null,
                        "\u597D\u611F ",
                        a.fetter)),
                React.createElement("em", null,
                    consLabel,
                    " ",
                    a.cons),
                React.createElement("small", null,
                    a.weapon?.name ?? '—',
                    " ",
                    a.weapon && 'Lv.' + a.weapon.level))))))));
}

export { TrainingStatCard as default };
