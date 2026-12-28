import dayjs from 'dayjs';
import React from 'react';
import { Page, Metrics, Face, Section, Empty } from './CardKit.js';

function AbyssCard({ data }) {
    const gameLabel = data.game === 'sr' ? '混沌回忆' : '深渊';
    const statList = [
        { title: '最强一击', avatar: data.damage_rank?.[0] },
        { title: '最多击破', avatar: data.defeat_rank?.[0] },
        { title: '最高承伤', avatar: data.take_damage_rank?.[0] },
        { title: '元素战技', avatar: data.normal_skill_rank?.[0] },
        { title: '元素爆发', avatar: data.energy_skill_rank?.[0] }
    ];
    const displayFloors = (data.floors ?? []).filter(f => f.levels?.length > 0).slice(-4);
    return (React.createElement(Page, { game: data.game, title: gameLabel, tag: '\u6311\u6218\u56DE\u987E', uid: data.uid, kind: 'battle abyss', meta: data.period },
        React.createElement(Metrics, { items: [
                ['最深进度', data.max_floor],
                ['获得星数', data.total_star],
                ['战斗次数', data.total_battle_times],
                data.game === 'sr' ? ['挑战层数', data.floors?.length ?? 0] : ['胜利次数', data.total_win_times]
            ] }),
        statList.some(s => s.avatar) && (React.createElement("div", { className: 'heroes' }, statList.map(s => s.avatar && (React.createElement("div", { key: s.title },
            React.createElement(Face, { game: data.game, name: '', src: s.avatar.icon, star: s.avatar.rarity }),
            React.createElement("small", null, s.title),
            React.createElement("b", null, s.avatar.value)))))),
        displayFloors.map(f => (React.createElement(Section, { key: f.index, title: f.name ?? '第 ' + f.index + ' 层', extra: f.star + ' / ' + f.max_star + ' 星' },
            React.createElement("div", { className: 'paper floors' }, f.levels.map(l => (React.createElement("div", { key: l.index, className: 'line' },
                React.createElement("div", null,
                    React.createElement("b", null, f.rounds !== undefined ? f.rounds + ' 轮' : '第 ' + l.index + ' 间'),
                    React.createElement("small", null,
                        '★'.repeat(l.star),
                        '☆'.repeat(Math.max(0, l.max_star - l.star)))),
                l.battles.map(b => (React.createElement("div", { key: b.index },
                    React.createElement("div", { className: 'party' }, b.avatars.map(a => (React.createElement(Face, { key: a.id, name: a.name ?? '', game: data.game, src: a.icon, mark: a.level, star: a.rarity })))),
                    React.createElement("small", null, /^\d{10}$/.test(b.timestamp) ? dayjs.unix(Number(b.timestamp)).format('MM-DD HH:mm') : b.timestamp))))))))))),
        !displayFloors.length && React.createElement(Empty, null, "\u6682\u65E0\u6311\u6218\u697C\u5C42\u8BB0\u5F55")));
}

export { AbyssCard as default };
