import React from 'react';
import { Page, Empty, Metrics, Section, Face } from './CardKit.js';

const DIFFICULTY_NAMES = {
    1: '普通',
    2: '进阶',
    3: '困难',
    4: '险恶',
    5: '无畏',
    6: '绝境'
};
const DIFFICULTY_ROMAN = {
    1: 'I',
    2: 'II',
    3: 'III',
    4: 'IV',
    5: 'V',
    6: 'VI'
};
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (m > 0) {
        return `${m}分${s}秒`;
    }
    return `${s}秒`;
}
function formatDps(dps) {
    if (dps >= 10000) {
        return `${(dps / 10000).toFixed(1)}万`;
    }
    return String(dps);
}
function HardChallengeCard({ data }) {
    const diff = data.best?.difficulty ?? 0;
    const diffLabel = diff > 0 ? `${DIFFICULTY_ROMAN[diff] ?? diff} · ${DIFFICULTY_NAMES[diff] ?? '未知'}` : '未挑战';
    return (React.createElement(Page, { kind: 'battle danger', title: '\u5E7D\u5883\u5371\u6218', uid: data.uid, tag: '\u6218\u7EE9\u56DE\u987E', meta: [data.schedule?.start_time, data.schedule?.end_time].filter(Boolean).join(' — ') }, !data.has_data ? (React.createElement(Empty, null, "\u6682\u65E0\u6311\u6218\u8BB0\u5F55")) : (React.createElement(React.Fragment, null,
        React.createElement(Metrics, { items: [
                ['最高难度', diffLabel],
                ['最佳用时', data.best?.has_data ? formatTime(data.best.second) : '—']
            ] }),
        data.challs.map((c, i) => (React.createElement(Section, { title: c.name, key: i, extra: formatTime(c.second) },
            React.createElement("div", { className: 'paper encounter' },
                React.createElement("div", { className: 'boss' },
                    c.monster?.icon && React.createElement("img", { src: c.monster.icon }),
                    React.createElement("b", null,
                        "Lv.",
                        c.monster?.level)),
                React.createElement("div", null,
                    React.createElement("div", { className: 'party' }, c.avatars.map(a => (React.createElement("div", { key: a.avatar_id },
                        React.createElement(Face, { name: a.name, star: a.rarity, mark: a.rank + '命' }),
                        React.createElement("small", null,
                            a.name,
                            " \u00B7 ",
                            a.level))))),
                    c.best_avatars?.map(a => (React.createElement("div", { className: 'row', key: a.avatar_id },
                        React.createElement("span", null, c.avatars.find(x => x.avatar_id === a.avatar_id)?.name ?? '最佳表现'),
                        React.createElement("b", null,
                            formatDps(a.dps),
                            " DPS")))))))))))));
}

export { HardChallengeCard as default };
