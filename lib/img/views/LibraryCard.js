import React from 'react';
import { Page, Section, Empty, Face } from './CardKit.js';

function LibraryCard({ data: d, faces = [] }) {
    const attrs = d.game === 'sr' ? ['生命值', '攻击力', '防御力', '速度'] : ['生命值', '攻击力', '防御力'];
    return (React.createElement(Page, { game: d.game, title: d.mode, tag: d.mode === '角色筛选' && d.game === 'gs' ? (/沙|杯|头|冠|帽/.test(d.term) ? '默认权重 · 含并列' : '能力按技能文本推断') : '喵喵资料库', meta: d.term || '全部角色', kind: 'library' },
        React.createElement(Section, { title: d.compare ? '角色基础属性' : '查询结果 · ' + d.total + ' 位', extra: d.compare ? '不含装备加成' : d.page + ' / ' + d.pages + ' 页' }, !d.items.length ? (React.createElement(Empty, null, d.hint)) : (React.createElement("div", { style: { display: 'grid', gap: 12, gridTemplateColumns: d.compare ? '1fr 1fr' : '1fr', overflowWrap: 'anywhere' } }, d.items.map(({ role: c, detail }, index) => (React.createElement("div", { key: c.name, style: {
                display: 'flex',
                flexDirection: d.compare ? 'column' : 'row',
                gap: 16,
                padding: 18,
                alignItems: 'center',
                background: d.game === 'sr' ? '#edf0f5' : '#f6f0e7',
                borderRadius: 12,
                color: '#303c54',
                borderLeft: '5px solid ' + (c.star === 5 ? '#d3a358' : '#9e88bf')
            } },
            React.createElement(Face, { src: faces[index], game: d.game, name: c.name, star: c.star }),
            React.createElement("div", { style: { width: '100%', minWidth: 0, fontSize: 21, lineHeight: 1.6 } },
                React.createElement("b", { style: { fontSize: 27 } }, c.name),
                React.createElement("span", { style: { marginLeft: 12, color: '#885728' } },
                    c.star,
                    "\u2605"),
                React.createElement("div", { style: { color: '#536581' } }, c.tags.filter(Boolean).join(' · ')),
                d.compare && (React.createElement("div", { style: { margin: '14px 0' } },
                    attrs.map((label, i) => (React.createElement("div", { key: label, style: { display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #bbc3cf', padding: '9px 0' } },
                        label,
                        React.createElement("b", null, c.stats[i])))),
                    React.createElement("b", null, "\u57F9\u517B\u6750\u6599"))),
                React.createElement("div", null, detail))))))))));
}

export { LibraryCard as default };
