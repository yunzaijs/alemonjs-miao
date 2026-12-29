import React from 'react';
import { Page, Section } from './CardKit.js';

function PanelCovers({ data: d }) {
    const rail = d.game === 'sr';
    return (React.createElement(Page, { game: d.game, title: d.name + ' · 面板图', kind: 'panel-covers', tag: '\u914D\u56FE\u7BA1\u7406', meta: '\u89D2\u8272\u9762\u677F \u00B7 \u6A2A\u5E45\u9884\u89C8', scene: d.items.find(i => i.active)?.src, footer: '\u4EC5\u673A\u5668\u4EBA\u4E3B\u4EBA\u53EF\u66F4\u6362\u4E0E\u5220\u9664\u914D\u56FE' },
        React.createElement(Section, { title: '\u914D\u56FE\u5217\u8868', extra: d.items.length + ' / 6' },
            d.items.map(item => (React.createElement("div", { key: item.slot, style: {
                    background: rail ? '#f1f1f1' : '#f6f1e8',
                    padding: '14px 18px',
                    marginBottom: 18,
                    borderRadius: rail ? 4 : 16,
                    border: rail ? '2px dashed #bdbdbd' : '4px double #d8c9ac'
                } },
                React.createElement("img", { src: item.src, style: { width: '100%', display: 'block', borderRadius: rail ? 2 : 10 } }),
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 16, marginTop: 12, fontSize: 22, color: '#39475b' } },
                    React.createElement("b", null,
                        "\u7F16\u53F7 0",
                        item.slot),
                    item.active && React.createElement("b", { style: { background: rail ? '#ffc755' : '#e3cca1', padding: '3px 14px', borderRadius: 16, fontSize: 18 } }, "\u4F7F\u7528\u4E2D"))))),
            !d.items.length && (React.createElement("div", { className: 'paper', style: { padding: 30, fontSize: 22 } },
                "\u5F53\u524D\u4F7F\u7528\u6E38\u620F\u9ED8\u8BA4\u5C01\u9762\u3002\u4E3B\u4EBA\u53EF\u9644\u56FE\u53D1\u9001",
                React.createElement("br", null),
                rail ? '/星铁' : '/原神',
                "\u4E0A\u4F20",
                d.name,
                "\u9762\u677F\u56FE")))));
}

export { PanelCovers as default };
