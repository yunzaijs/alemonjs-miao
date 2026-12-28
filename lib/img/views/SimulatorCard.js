import React from 'react';
import { Page, Section } from './CardKit.js';

function SimulatorCard({ data }) {
    const { art: a, slot, cv, weighted, history, initial } = data;
    const line = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 };
    return (React.createElement(Page, { game: 'gs', kind: 'simulator', title: '\u5723\u9057\u7269\u6A21\u62DF', tag: '\u55B5\u55B5\u5DE5\u574A', meta: [data.domain, a.setName, slot].filter(Boolean).join(' · ') },
        React.createElement(Section, { title: a.name, extra: a.level === 20 ? '强化完成' : '初始 ' + initial + ' 词条' },
            React.createElement("div", { style: { background: '#f7f2e9', border: '5px double #ddcdb4', padding: 24, borderRadius: 19, color: '#38445a' } },
                React.createElement("div", { style: { ...line, justifyContent: 'flex-start', gap: 24 } },
                    React.createElement("div", { style: {
                            background: 'linear-gradient(145deg,#805044,#eab869)',
                            width: 170,
                            height: 170,
                            borderRadius: '14px 14px 34px 14px',
                            display: 'grid',
                            placeItems: 'center',
                            position: 'relative'
                        } },
                        a.icon ? React.createElement("img", { width: 157, src: a.icon }) : React.createElement("b", { style: { color: 'white' } }, slot),
                        React.createElement("b", { style: {
                                position: 'absolute',
                                left: 8,
                                bottom: 7,
                                color: 'white',
                                background: '#40342dcc',
                                padding: '3px 12px',
                                borderRadius: 8,
                                fontSize: 22
                            } },
                            "+",
                            a.level)),
                    React.createElement("div", { style: { flex: 1 } },
                        React.createElement("div", { style: { color: '#b87e29', fontSize: 28, letterSpacing: 4 } }, "\u2605\u2605\u2605\u2605\u2605"),
                        React.createElement("div", { style: { fontSize: 25 } }, a.mainName),
                        React.createElement("b", { style: { fontSize: 47 } }, a.mainValue)),
                    React.createElement("div", { style: { textAlign: 'center', borderLeft: '2px solid #dbc9a8', paddingLeft: 20 } },
                        React.createElement("b", { style: { fontSize: 41, color: '#995f28' } }, cv.toFixed(1)),
                        React.createElement("div", { style: { fontSize: 21 } }, "\u53CC\u66B4\u5206"),
                        React.createElement("div", { style: { fontSize: 18, marginTop: 6 } },
                            "\u52A0\u6743\u8BCD\u6761 ",
                            weighted.toFixed(1)))),
                React.createElement("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 22 } },
                    a.subStats.map(x => (React.createElement("div", { key: x.key, style: { ...line, background: 'white', borderRadius: 10, fontSize: 22, padding: 16 } },
                        React.createElement("span", null,
                            x.name,
                            " ",
                            x.rolls > 1 && React.createElement("small", { style: { color: '#946524' } },
                                "\u00D7",
                                x.rolls)),
                        React.createElement("b", null, x.value)))),
                    a.subStats.length === 3 && React.createElement("div", { style: { padding: 16, fontSize: 21, color: '#806949' } }, "+4 \u89E3\u9501\u7B2C\u56DB\u6761\u5C5E\u6027")))),
        React.createElement(Section, { title: '\u5F3A\u5316\u8BB0\u5F55', extra: history.length + ' / 5' },
            React.createElement("div", { style: { ...line, marginBottom: 14 } }, [4, 8, 12, 16, 20].map(n => (React.createElement("b", { key: n, style: {
                    flex: 1,
                    textAlign: 'center',
                    borderRadius: 8,
                    padding: 10,
                    background: a.level >= n ? '#e7d0a5' : '#f2eee8',
                    color: a.level >= n ? '#604327' : '#827a70',
                    fontSize: 22
                } },
                "+",
                n)))),
            history.map(x => (React.createElement("div", { key: x.level, style: { ...line, padding: '10px 16px', borderBottom: '1px solid #ede5d6', fontSize: 22 } },
                React.createElement("b", { style: { color: '#946524', width: 66 } },
                    "+",
                    x.level),
                React.createElement("span", { style: { flex: 1 } }, x.name),
                React.createElement("b", null,
                    "+",
                    x.value)))),
            React.createElement("div", { style: { fontSize: 20, color: '#796b5c', marginTop: 14 } },
                "\u53CC\u66B4\u5206 = \u66B4\u51FB\u7387 \u00D7 2 + \u66B4\u51FB\u4F24\u5BB3 \u00B7 \u52A0\u6743\u8BCD\u6761\u6309\u901A\u7528\u8F93\u51FA\u6743\u91CD\u8BA1\u7B97",
                React.createElement("br", null),
                "\u6A21\u62DF\u6982\u7387 \u00B7 \u91CD\u5237\u4F1A\u66FF\u6362\u5F53\u524D\u8BB0\u5F55 \u00B7 \u4E0D\u8BA1\u5165\u9762\u677F\u4E0E\u6392\u884C"))));
}

export { SimulatorCard as default };
