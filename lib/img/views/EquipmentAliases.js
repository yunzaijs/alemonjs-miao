import React from 'react';
import { Page, Section } from './CardKit.js';

function EquipmentAliases({ data: d }) {
    const sr = d.game === 'sr';
    const base = sr ? '/星铁' : '/原神';
    const label = sr ? '光锥' : '武器';
    return (React.createElement(Page, { game: d.game, title: label + '别名', meta: '收录匹配 ' + d.total + ' 件 · ' + d.label, kind: 'equipment-alias', tag: '\u88C5\u5907\u56FE\u9274', footer: '发送 ' + base + '查看' + label + '别名 + 关键词 · 支持装备和角色名' },
        React.createElement(Section, { title: d.term ? '搜索 · ' + d.term : '名称索引', extra: label + ' / 简称与专武' }, d.items.map(item => (React.createElement("div", { key: item.name, style: {
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '16px 20px',
                marginBottom: 12,
                background: sr ? '#f1f1f1' : '#f6f1e8',
                borderRadius: sr ? 4 : 16,
                border: sr ? '2px dashed #c7c8ca' : '4px double #dfd2bc'
            } },
            React.createElement("div", { style: {
                    width: 88,
                    height: 88,
                    borderRadius: sr ? 5 : 15,
                    flexShrink: 0,
                    background: sr ? '#e3dccf' : '#ede3cf',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 32,
                    color: '#946637'
                } }, item.icon.startsWith('data:image/') ? React.createElement("img", { src: item.icon, style: { width: 84, height: 84, objectFit: 'contain' } }) : item.name.slice(0, 1)),
            React.createElement("div", { style: { color: '#38475d', fontSize: 24, flex: 1, overflowWrap: 'anywhere' } },
                React.createElement("b", null, item.name),
                React.createElement("div", { style: { marginTop: 6, color: '#765935', fontSize: 20, lineHeight: 1.55 } }, item.words.join(' · ') || '请使用装备全名'),
                !item.available && React.createElement("small", null, "\u7F3A\u5C11\u53EF\u9760\u5C5E\u6027\uFF0C\u6682\u4E0D\u53C2\u4E0E\u6362\u88C5")))))),
        d.items.length === 1 && (React.createElement(Section, { title: '\u6307\u4EE4\u793A\u4F8B' },
            React.createElement("div", { className: 'paper', style: { fontSize: 22, lineHeight: 1.8, padding: '18px 24px' } },
                base + d.items[0].name + label + '图鉴',
                React.createElement("br", null),
                base + d.items[0].name + label + '养成')))));
}

export { EquipmentAliases as default };
