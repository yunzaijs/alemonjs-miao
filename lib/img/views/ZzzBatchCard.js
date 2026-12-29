import React from 'react';
import { Page, Metrics, Section } from './CardKit.js';

function ZzzBatchCard({ data: d }) {
    const valid = d.rows.filter(x => !x.error).length;
    return (React.createElement(Page, { game: 'zzz', kind: 'challenges', title: d.force ? '面板刷新' : '代理人对比', tag: d.isPublic ? '公开展柜' : '个人记录', meta: (d.isPublic ? 'Enka' : '米游社') + ' · UID ' + d.uid, footer: d.isPublic ? '公开装备属性为估算值 · 按展示名单查询' : '仅查询本人角色 · 选择下方代理人查看详情' },
        React.createElement(Metrics, { items: [
                [d.force ? '刷新成功' : '读取成功', valid],
                ['未完成', d.rows.length - valid],
                ['代理人', d.rows.length]
            ] }),
        React.createElement(Section, { title: '\u4EE3\u7406\u4EBA\u9762\u677F', extra: '\u516D\u76D8\u9F50\u5168\u65F6\u663E\u793A\u603B\u5206' }, d.rows.map((x, i) => (React.createElement("div", { key: i, style: {
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                marginBottom: 10,
                background: '#2c2d2e',
                borderRadius: 14,
                padding: '18px 20px',
                color: '#fff',
                borderLeft: '6px solid ' + (x.error ? '#999' : '#ffe000')
            } },
            x.icon.startsWith('data:image/') ? (React.createElement("img", { src: x.icon, style: { width: 100, height: 100, borderRadius: 12, objectFit: 'contain', background: '#151516' } })) : (React.createElement("b", { style: { width: 100, textAlign: 'center', fontSize: 36, color: '#858589' } },
                "0",
                i + 1)),
            React.createElement("div", { style: { flex: 1, fontSize: 21 } },
                React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                    React.createElement("b", { style: { fontSize: 27 } }, x.name),
                    React.createElement("span", { style: { color: '#ffe000' } }, x.score)),
                x.error ? (React.createElement("div", { style: { color: '#f5b789' } }, x.error)) : (React.createElement(React.Fragment, null,
                    React.createElement("div", { style: { color: '#c8c9ce', margin: '6px 0' } },
                        "Lv.",
                        x.level || '—',
                        " \u00B7 \u5F71\u753B ",
                        x.rank || '—',
                        " \u00B7 ",
                        x.weapon),
                    React.createElement("div", null,
                        "\u653B\u51FB\u529B ",
                        React.createElement("b", null, x.attack),
                        " \u66B4\u51FB\u7387 ",
                        React.createElement("b", null, x.crit)))))))))));
}

export { ZzzBatchCard as default };
