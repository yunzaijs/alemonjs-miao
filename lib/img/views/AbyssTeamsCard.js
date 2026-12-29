import React from 'react';
import { Page, Section, Face } from './CardKit.js';

function AbyssTeamsCard({ data: d }) {
    return (React.createElement(Page, { kind: 'abyss-teams', tag: d.hard ? (d.difficulty ?? '社区样本') : '深境螺旋 · 第十二层', title: (d.personal ? '我的' : '热门') + (d.hard ? '幽境' : '深渊') + '配队', meta: [d.version, d.personal ? (d.pairs[0]?.top.trained ? '按原始天赋与等级匹配' : '天赋或等级不全 · 按已知等级匹配') : ''].filter(Boolean).join(' · '), footer: d.personal ? '普攻 / 战技 / 爆发 · 原始等级，未计圣遗物 · 提瓦特小助手' : '提瓦特小助手 · ' + (d.hard ? '三路' : '上下半') + '独立统计，组合供参考' }, d.pairs.map((pair, i) => (React.createElement(Section, { key: i, title: '方案 ' + ['一', '二', '三', '四'][i], extra: d.personal ? '持有 ' + pair.ready + (d.hard ? ' / 12' : ' / 8') : d.hard ? '三路角色不重复' : '上下半角色不重复' },
        React.createElement("div", { style: { background: '#f4efe7', border: '2px solid #dfd3bd', borderRadius: 16, padding: '0 16px' } }, (pair.middle ? [pair.top, pair.middle, pair.bottom] : [pair.top, pair.bottom]).map((team, j) => (React.createElement("div", { key: j, style: {
                display: 'grid',
                gridTemplateColumns: '116px repeat(4,1fr)',
                alignItems: 'center',
                textAlign: 'center',
                padding: '16px 0',
                borderTop: j ? '1px solid #ded1ba' : ''
            } },
            React.createElement("div", { style: { color: '#896742', fontSize: 18 } },
                React.createElement("b", { style: { display: 'block', color: '#404c62', fontSize: 26, marginBottom: 8 } }, d.hard ? ['第一路', '第二路', '第三路'][j] : j ? '下半' : '上半'),
                (j === 0 ? team.up : d.hard && j === 1 ? (team.mid ?? 0) : team.down).toLocaleString('zh-CN'),
                " \u6B21"),
            React.createElement(Members, { team: team, data: d }))))))))));
}
function Members({ team, data: d }) {
    return (React.createElement(React.Fragment, null, team.members.map(r => (React.createElement("div", { key: r.name, style: { display: 'grid', justifyItems: 'center', gap: 6, fontSize: r.name.length > 5 ? 16 : 19, color: '#39465b' } },
        React.createElement(Face, { name: r.name, src: d.icons[r.name], star: r.star, mark: d.personal && r.owned ? (r.level ? 'Lv.' + r.level : '已持有') : undefined }),
        React.createElement("b", null, r.name),
        d.personal && React.createElement("span", { style: { fontSize: 16, color: r.owned ? '#876745' : '#93989e' } }, r.owned ? '武器 ' + (r.weaponLevel ?? '—') : '未持有'),
        d.personal && (React.createElement("span", { style: { fontSize: 16, color: '#625642', whiteSpace: 'nowrap' } }, r.owned ? (r.talents?.join(' / ') ?? '天赋未知') : '\u00a0')))))));
}
function TeamLaneCard({ data: d }) {
    const method = d.personal ? (d.teams[0]?.trained ? '持有、原始天赋和等级' : '持有与已知等级') : '本路出场次数';
    return (React.createElement(Page, { kind: 'abyss-teams', title: d.title, tag: d.tag, meta: [d.version, d.caption].filter(Boolean).join(' · '), footer: '\u63D0\u74E6\u7279\u5C0F\u52A9\u624B \u00B7 \u5360\u6BD4\u4E3A\u672C\u8DEF\u6B21\u6570\u9664\u4EE5\u8BE5\u961F\u5404\u8DEF\u603B\u6B21\u6570\uFF0C\u4EC5\u5C55\u793A\u56DB\u4EBA\u961F' },
        React.createElement(Section, { title: d.personal ? '我的配队' : '热门配队', extra: '按' + method + '排序' },
            React.createElement("div", { className: 'paper', style: { padding: '0 16px' } }, d.teams.map((team, i) => (React.createElement("div", { key: i, style: {
                    display: 'grid',
                    gridTemplateColumns: '143px repeat(4,1fr)',
                    alignItems: 'center',
                    textAlign: 'center',
                    padding: '18px 0',
                    borderTop: i ? '1px solid #ded1ba' : ''
                } },
                React.createElement("div", { style: { textAlign: 'left', color: '#886742', fontSize: 17 } },
                    React.createElement("b", { style: { fontSize: 18, display: 'block' } },
                        "\u7B2C ",
                        d.offset + i + 1,
                        " \u540D"),
                    React.createElement("div", { style: { color: '#3d485d', fontSize: 28, fontWeight: 700, margin: '6px 0' } },
                        team.count.toLocaleString('zh-CN'),
                        " \u6B21"),
                    d.personal && React.createElement("div", { style: { marginBottom: 4 } },
                        "\u6301\u6709 ",
                        team.ready,
                        " / 4"),
                    React.createElement("div", null,
                        "\u5360\u6BD4 ",
                        ((100 * team.count) / team.total).toFixed(1),
                        "%")),
                React.createElement(Members, { team: team, data: d }))))))));
}

export { TeamLaneCard, AbyssTeamsCard as default };
