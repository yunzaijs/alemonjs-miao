import React from 'react';
import { Page, Metrics, Section, Face } from './CardKit.js';

function BackupCard({ data: d }) {
    const rail = d.game === 'sr';
    return (React.createElement(Page, { game: d.game, uid: d.uid, title: d.op, kind: 'profiles', tag: '\u79C1\u4EBA\u5C55\u793A\u67DC', meta: d.at, footer: '\u5907\u4EFD\u4FDD\u7559 30 \u5929 \u00B7 \u6062\u590D\u53EA\u5207\u6362\u5BF9\u6BD4\u57FA\u51C6\uFF0C\u4E0D\u6539\u53D8\u6E38\u620F\u6570\u636E' },
        React.createElement(Metrics, { items: [
                ['展示角色', d.total],
                ['变化角色', d.base ? d.changed : '—'],
                ['页码', d.page + ' / ' + d.pages]
            ] }),
        React.createElement(Section, { title: d.base ? '角色变化' : '面板摘要', extra: d.base ? '对比 ' + d.base : '首次保存' }, d.rows.map(a => (React.createElement("div", { key: a.id, className: 'paper', style: { padding: 18, display: 'flex', gap: 18, alignItems: 'flex-start', marginBottom: 12 } },
            React.createElement(Face, { src: 'faceImg' in a ? String(a.faceImg ?? '') : undefined, name: a.name, game: d.game, star: a.rarity }),
            React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
                    React.createElement("h3", null,
                        a.name,
                        " ",
                        React.createElement("em", null,
                            "Lv.",
                            a.stats.等级)),
                    React.createElement("b", { style: { color: rail ? '#a16917' : '#895e39', fontSize: 20 } }, a.status)),
                React.createElement("div", { style: { fontSize: 20, lineHeight: 1.65, color: '#4e596a', overflowWrap: 'anywhere' } }, a.changes.length ? (a.changes.map(([key, old, value]) => (React.createElement("div", { key: key },
                    key,
                    " \u00B7 ",
                    old,
                    " \u2192 ",
                    React.createElement("b", null, value))))) : (React.createElement(React.Fragment, null,
                    React.createElement("div", null,
                        "\u653B\u51FB ",
                        a.stats.攻击力,
                        " \u00B7 \u53CC\u66B4 ",
                        a.stats.暴击率,
                        " / ",
                        a.stats.暴击伤害),
                    React.createElement("div", null,
                        rail ? a.stats.光锥 : a.stats.武器,
                        " \u00B7 \u6280\u80FD ",
                        a.stats.技能)))))))))));
}

export { BackupCard as default };
