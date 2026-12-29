import React from 'react';
import { Page, Face, Section } from './CardKit.js';

function MaterialGapCard({ name, face, full, data, plan }) {
    return (React.createElement(Page, { game: 'sr', title: name, tag: plan ? '剩余缺口' : '材料缺口', kind: 'material-gap', hero: React.createElement(Face, { name: name, src: face, game: 'sr' }), meta: plan ? plan.label : full ? '从零培养 · 晋阶、技能与节点解锁' : '从零培养 · 晋阶与技能' },
        React.createElement("style", null, '.gap-count{display:flex;background:#242329;color:white;padding:18px;border-radius:12px;text-align:center}.gap-count .gap-stat{flex:1;border-left:1px solid #ffffff30}.gap-count .gap-stat:first-child{border:none}.gap-count .gap-stat b{color:#fff;display:block;font-size:33px}.gap-count span{color:#e3ded6;font-size:18px}.gap-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,102px);align-items:center;text-align:center;padding:11px 0;font-size:22px}.gap-row+ .gap-row{border-top:1px solid #d3d1cc}.gap-row .gap-label{display:flex;text-align:left;align-items:center;gap:10px;font-size:20px}.gap-row img,.gap-empty{width:48px;height:48px;border-radius:6px;flex:none}.gap-empty{display:grid;place-items:center;background:#ede7dd;color:#977940}.gap-row.head{color:#645b4b;font-size:18px}'),
        React.createElement("div", { className: 'gap-count' }, [
            ['已足够', data.enough],
            ['有缺口', data.lacking],
            ['未返回', data.unknown]
        ].map(([label, value]) => (React.createElement("div", { className: 'gap-stat', key: label },
            React.createElement("b", null, value),
            React.createElement("span", null, label))))),
        plan && plan.skills.length > 0 && (React.createElement(Section, { title: '\u6280\u80FD\u76EE\u6807', extra: '\u5F53\u524D \u2192 \u76EE\u6807' },
            React.createElement("div", { className: 'paper', style: { display: 'flex', padding: '18px 6px' } }, plan.skills.map(({ name, from, to }, i) => (React.createElement("div", { key: name, style: { flex: 1, textAlign: 'center', borderLeft: i ? '1px dashed #c3bbaa' : 'none' } },
                React.createElement("div", { style: { color: '#68615b', fontSize: 18 } }, name),
                React.createElement("div", { style: { fontSize: 24, fontWeight: 700, marginTop: 6 } }, from === to ? (React.createElement("span", { style: { color: '#747474' } }, to)) : (React.createElement(React.Fragment, null,
                    from,
                    " ",
                    React.createElement("span", { style: { color: '#978568' } }, "\u2192"),
                    " ",
                    React.createElement("span", { style: { color: '#a55712' } }, to)))))))))),
        React.createElement(Section, { title: '\u6750\u6599\u5BF9\u7167', extra: '已核对 ' + data.known + ' / ' + data.rows.length + ' 种' },
            React.createElement("div", { className: 'paper', style: { padding: '10px 22px' } },
                React.createElement("div", { className: 'gap-row head' },
                    React.createElement("div", { className: 'gap-label' }, "\u6750\u6599"),
                    React.createElement("span", null, plan ? '还需' : '总需求'),
                    React.createElement("span", null, "\u6301\u6709"),
                    React.createElement("span", null, "\u7F3A\u53E3")),
                data.rows.map(row => (React.createElement("div", { className: 'gap-row', key: row.id },
                    React.createElement("div", { className: 'gap-label' },
                        row.icon ? React.createElement("img", { src: row.icon }) : React.createElement("span", { className: 'gap-empty' }, "\u25C7"),
                        row.name),
                    React.createElement("span", null, row.num),
                    React.createElement("span", null, row.owned ?? '—'),
                    React.createElement("b", { style: { color: row.gap === undefined ? '#716d69' : row.gap ? '#ad5814' : '#347469' } }, row.gap === undefined ? '未知' : row.gap || '足够')))))),
        React.createElement("p", { style: { fontSize: 18, lineHeight: 1.65, color: '#605950', marginTop: 18 } },
            plan ? '手填进度，不计节点、经验、信用点与合成。' : '按满级总需求减去当前库存，未扣除已完成的培养进度，不折算合成。',
            "\u517B\u6210\u5DE5\u5177\u672A\u8FD4\u56DE\u7684\u6750\u6599\u4EE5\u300C\u2014\u300D\u6807\u8BB0\u3002")));
}

export { MaterialGapCard as default };
