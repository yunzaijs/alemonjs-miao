import React from 'react';
import { Page, Section, Empty, Face } from './CardKit.js';

const box = { borderRadius: 16, padding: '18px 22px', background: '#f5efe6', border: '2px solid #e3d7c3', marginBottom: 16, color: '#39465c', fontSize: 22 };
function GearSnapshotCard({ data: d }) {
    return (React.createElement(Page, { kind: 'gear-snapshot', uid: d.uid, tag: '\u79C1\u804A \u00B7 \u88C5\u5907\u5FEB\u7167', title: d.title, meta: d.meta, footer: d.rows ? '同属性装备可能有多件 · 请在游戏内手动核对' : '私聊 /原神保存快照 名称 · 最后写入后保留 30 天' },
        React.createElement(Section, { title: d.rows ? '装备还原清单' : '我的配装', extra: d.label },
            d.list?.length === 0 && React.createElement(Empty, null, "\u6682\u65E0\u5FEB\u7167\uFF0C\u53D1\u9001 /\u539F\u795E\u4FDD\u5B58\u5FEB\u7167 \u6DF1\u6E0A"),
            d.list?.map(s => (React.createElement("div", { key: s.num, style: box },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 12 } },
                    React.createElement("b", { style: { color: '#926937' } },
                        "#",
                        s.num),
                    React.createElement("b", { style: { flex: 1, overflowWrap: 'anywhere' } }, s.name),
                    React.createElement("span", { style: { color: '#806543', fontSize: 18 } },
                        s.auto ? '自动' : '手动',
                        " \u00B7 ",
                        s.at)),
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, flexWrap: 'wrap' } }, s.characters.map(a => (React.createElement(Face, { key: a.name, name: a.name, src: a.faceImg, star: a.rarity }))))))),
            d.rows?.map(a => (React.createElement("div", { key: a.name, style: box },
                React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 14 } },
                    React.createElement(Face, { name: a.name, src: a.faceImg, star: a.rarity }),
                    React.createElement("b", { style: { flex: 1 } }, a.name),
                    React.createElement("b", { style: { color: a.changes.length ? '#996932' : '#517b74' } }, !a.visible ? '当前未展示' : a.changes.length ? a.changes.length + ' 处变化' : '配装一致')),
                a.changes.map(c => (React.createElement("div", { key: c.slot, style: { borderTop: '1px solid #d8cbb7', marginTop: 14, paddingTop: 12, lineHeight: 1.55 } },
                    React.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', gap: 12 } },
                        React.createElement("b", null, c.slot),
                        React.createElement("span", { style: { color: '#84613c', fontSize: 18 } }, c.hint)),
                    React.createElement("div", { style: { fontSize: 19, color: '#6c737d' } },
                        "\u5F53\u524D \u00B7 ",
                        c.worn),
                    React.createElement("div", { style: { fontSize: 20, color: '#875f32' } },
                        "\u76EE\u6807 \u00B7 ",
                        c.target))))))))));
}

export { GearSnapshotCard as default };
