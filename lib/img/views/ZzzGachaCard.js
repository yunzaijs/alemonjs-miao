import React from 'react';
import { Page, Metrics, Section } from './CardKit.js';

const yellow = '#ffe100';
const card = { background: '#2c2d2f', padding: '15px 18px', borderRadius: 14, color: '#fcfcfc', fontSize: 22 };
const line = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const instructions = [
    ['01', '绑定角色', '私聊发送 /绝区零绑定uid 加你的 UID。'],
    ['02', '刷新记录', '已登录米游社时，私聊发送 /绝区零刷新抽卡记录。也可单独私聊发送官方调频历史链接。'],
    ['03', '按频段查看', '/绝区零抽卡分析 查看六个频段，/绝区零独家记录 查看该频段所有等级。']
];
function ZzzGachaCard({ data: d }) {
    const overview = d && !d.pool && !d.showAll;
    return (React.createElement(Page, { game: 'zzz', kind: 'challenges', title: d ? (d.pool ? d.channels[0].title : d.showAll ? '调频记录' : '调频分析') : '调频帮助', tag: d ? '个人记录' : '六个频段', meta: d ? 'UID ' + d.uid + (d.notice ? ' · ' + d.notice : '') : '抽卡记录 · 导入与查看', footer: d ? '仅统计已导入记录 · 首次 S 级间隔可能不完整' : '链接含个人授权信息，请勿发到群内' },
        d && (React.createElement(Metrics, { items: [
                ['调频次数', d.count],
                ['S 级', d.s],
                ['A 级', d.a],
                ['S 级占比', d.count ? ((100 * d.s) / d.count).toFixed(2) + '%' : '—']
            ] })),
        !d?.count && (React.createElement(Section, { title: '\u5982\u4F55\u5BFC\u5165', extra: '\u4EC5\u9650\u79C1\u804A' },
            instructions.map(([id, title, body]) => (React.createElement("div", { key: id, style: { ...card, marginBottom: 12 } },
                React.createElement("b", { style: { color: yellow, fontSize: 26 } },
                    id,
                    " \u00B7 ",
                    title),
                React.createElement("div", { style: { marginTop: 10, lineHeight: 1.55 } }, body)))),
            React.createElement("div", { style: card }, "\u94FE\u63A5\u6388\u6743\u4FDD\u5B58 24 \u5C0F\u65F6\u3002\u5DF2\u5BFC\u5165\u8BB0\u5F55\u6309\u7528\u6237\u548C UID \u5206\u5F00\u4FDD\u5B58\uFF0C\u8D26\u53F7\u5207\u6362\u540E\u4E0D\u4F1A\u6DF7\u7B97\u3002"))),
        d && !!d.count && (React.createElement(React.Fragment, null,
            !d.showAll && (React.createElement(Section, { title: overview ? '频段总览' : '频段统计', extra: d.period },
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: overview ? '1fr 1fr' : '1fr', gap: 10 } }, d.channels.map(x => (React.createElement("div", { key: x.id, style: { ...card, opacity: x.count ? 1 : 0.65 } },
                    React.createElement("div", { style: line },
                        React.createElement("b", { style: { fontSize: 25 } }, x.title),
                        React.createElement("b", { style: { color: yellow } },
                            x.count,
                            " \u62BD")),
                    React.createElement("div", { style: { ...line, fontSize: 20, marginTop: 12, color: '#c9c9ca' } },
                        React.createElement("span", null,
                            "S \u7EA7 ",
                            x.top),
                        React.createElement("span", null,
                            "\u5DF2\u57AB ",
                            x.since),
                        React.createElement("span", null,
                            "\u5E73\u5747 ",
                            x.avg || '—')))))))),
            React.createElement(Section, { title: d.showAll ? '全部等级' : 'S 级记录', extra: d.page + ' / ' + d.pages + ' 页' },
                !d.items.length && React.createElement("div", { style: card }, "\u5F53\u524D\u8BB0\u5F55\u4E2D\u6682\u65E0 S \u7EA7"),
                d.items.map((x, i) => {
                    const color = x.grade === 'S' ? '#ffab31' : x.grade === 'A' ? '#c59aff' : '#8ecef9';
                    return (React.createElement("div", { key: i, style: { ...card, ...line, marginBottom: 8, padding: '10px 16px', borderLeft: '6px solid ' + color } },
                        React.createElement("b", { style: { color, fontSize: 31, width: 25 } }, x.grade),
                        x.icon.startsWith('data:image/') ? (React.createElement("img", { src: x.icon, style: { width: 64, height: 64, borderRadius: 10, background: '#151515', objectFit: 'contain' } })) : (React.createElement("b", { style: { fontSize: 18, color } }, x.itemType)),
                        React.createElement("div", { style: { flex: 1 } },
                            React.createElement("b", { style: { fontSize: 24 } }, x.name),
                            React.createElement("div", { style: { color: '#c6c6c6', marginTop: 5, fontSize: 18 } },
                                x.channel,
                                " \u00B7 ",
                                x.time)),
                        React.createElement("b", { style: { color: yellow } }, x.gap ? x.gap + ' 抽' : x.itemType)));
                }))))));
}

export { ZzzGachaCard as default };
