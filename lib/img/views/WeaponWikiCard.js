import React from 'react';
import { Page, Section } from './CardKit.js';
import Emblem from './Emblem.js';

function WeaponWikiCard({ data: d, plan }) {
    const rail = d.game === 'sr';
    const bg = rail ? '#eff0f2' : '#f7f2ea';
    const panel = { background: bg, borderRadius: rail ? 4 : 15, border: rail ? '2px dashed #c4c6c9' : '4px double #dacbb3', color: '#364259', padding: 20 };
    const info = d.info;
    const materials = plan?.materials ?? info?.materials ?? [];
    return (React.createElement(Page, { game: d.game, title: d.name, tag: d.type + (plan ? '养成' : '图鉴'), meta: d.tags.slice(0, 4).join(' · '), kind: 'blueprint' },
        React.createElement("div", { style: { ...panel, display: 'flex', alignItems: 'center', gap: 26 } },
            React.createElement("div", { style: {
                    width: 155,
                    height: 155,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'linear-gradient(140deg,#f6f1e7,#dfd0b6)',
                    borderRadius: rail ? 6 : 16
                } }, d.icon ? React.createElement("img", { src: d.icon, width: 148, height: 148, style: { objectFit: 'contain' } }) : React.createElement(Emblem, { name: d.type })),
            plan ? (React.createElement("div", { style: { flex: 1 } },
                React.createElement("b", { style: { fontSize: 32 } },
                    "Lv. ",
                    plan.from,
                    plan.promoted ? '+' : '',
                    " \u2192 ",
                    plan.to,
                    plan.promote ? '+' : ''),
                React.createElement("div", { style: { fontSize: 24, marginTop: 10 } },
                    "\u5347\u7EA7\u7ECF\u9A8C ",
                    React.createElement("strong", { style: { color: '#916631' } }, plan.exp.toLocaleString('en-US'))),
                !rail && (React.createElement("div", { style: { fontSize: 20, marginTop: 10 } },
                    "\u7CBE\u953B\u7528\u9B54\u77FF \u00D7 ",
                    plan.ore,
                    " \u00B7 \u6469\u62C9 ",
                    plan.mora?.toLocaleString('en-US'))),
                React.createElement("div", { style: { fontSize: 20, marginTop: 12 } }, plan.caps.length ? '突破等级 ' + plan.caps.join(' / ') : '此区间无需突破'))) : (React.createElement("div", { style: { flex: 1 } },
                React.createElement("b", { style: { fontSize: 26, color: '#916631' } }, info?.level ? info.level + ' 属性' : d.type),
                info?.stats.length ? (info.stats.map((line, i) => (React.createElement("div", { key: i, style: { marginTop: 6, borderTop: '1px solid #c6b59955', paddingTop: 7, fontSize: 23 } }, line)))) : (React.createElement("p", { style: { fontSize: 22 } }, d.tags.join(' · ')))))),
        !plan && !!info?.skill && (React.createElement(Section, { title: rail ? '光锥技能' : '武器效果' },
            React.createElement("div", { style: { ...panel, whiteSpace: 'pre-line', fontSize: 22, lineHeight: 1.7, overflowWrap: 'anywhere' } }, info.skill))),
        !!materials.length && (React.createElement(Section, { title: plan ? '突破材料' : '培养材料', extra: plan ? '区间合计' : '百科合计' },
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 } }, materials.map(x => (React.createElement("div", { key: x.name, style: { display: 'flex', alignItems: 'center', gap: 9, padding: 12, borderRadius: 12, background: bg, color: '#39475e' } },
                x.icon && React.createElement("img", { src: x.icon, width: 59, height: 59, style: { objectFit: 'contain' } }),
                React.createElement("b", { style: { fontSize: 20, flex: 1 } }, x.name),
                React.createElement("b", { style: { fontSize: 21, color: '#905f28' } },
                    "\u00D7",
                    x.num))))))),
        !!d.effects.length && (React.createElement(Section, { title: '\u5957\u88C5\u6548\u679C' }, d.effects.map((x, i) => (React.createElement("div", { key: i, style: { ...panel, fontSize: 23, lineHeight: 1.62, marginTop: 10 } }, x))))),
        !!d.parts.length && (React.createElement(Section, { title: '\u5957\u88C5\u90E8\u4EF6' },
            React.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 9 } }, d.parts.map((x, i) => (React.createElement("div", { key: i, style: { background: bg, textAlign: 'center', padding: 8, borderRadius: 13, color: '#39475e' } },
                x.icon && React.createElement("img", { width: 96, src: x.icon }),
                React.createElement("div", { style: { fontSize: 18, color: '#906226' } }, x.slot),
                React.createElement("b", { style: { fontSize: 19 } }, x.name))))))),
        plan && React.createElement("p", { className: 'note' },
            "\u7B49\u7EA7\u540E\u5E26 + \u8868\u793A\u5DF2\u7A81\u7834\uFF0C\u672A\u6263\u9664\u5E93\u5B58\u3002",
            rail ? '信用点仅计晋阶。' : '魔矿按整块向上取整，摩拉估算含升级与突破。'),
        !plan && !info && !d.parts.length && !d.effects.length && React.createElement("p", { className: 'note' }, "\u6682\u65F6\u53EA\u80FD\u8BFB\u53D6\u76EE\u5F55\uFF0C\u8BE6\u7EC6\u5C5E\u6027\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002")));
}

export { WeaponWikiCard as default };
