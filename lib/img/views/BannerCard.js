import React from 'react';
import { Page, Face, Section } from './CardKit.js';

function BannerCard({ data: d }) {
    const meta = '资料截至 ' + d.through + ' · ' + (d.single ? '含首期' : d.page);
    return (React.createElement(Page, { title: d.title, kind: d.single ? 'return-log' : 'rerun', tag: '\u7948\u613F\u6863\u6848', meta: meta, footer: d.source, compact: !d.single, hero: d.single && React.createElement(Face, { name: d.single.name, src: d.single.faceImg, star: d.single.rarity }) },
        d.poster && d.single && (React.createElement(Section, { title: d.poster.title ?? '活动祈愿', extra: d.poster.version + ' 版本 · 祈愿公告' },
            React.createElement("img", { src: d.poster.src, alt: '\u7948\u613F\u516C\u544A', style: { display: 'block', width: '100%', maxHeight: 370, objectFit: 'contain', borderRadius: 14 } }))),
        React.createElement(Section, { title: d.single ? '已收录的 UP 记录' : '档案内最近一次 UP', extra: d.total + (d.single ? ' 期' : ' 项 · 按日期升序') },
            React.createElement("div", { className: d.single ? 'paper history' : 'paper' }, d.single
                ? d.single.records.map(r => (React.createElement("div", { key: r.start, className: 'line' },
                    React.createElement("em", null, r.version),
                    React.createElement("b", null, "\u89D2\u8272\u6D3B\u52A8\u7948\u613F"),
                    React.createElement("span", null, r.start))))
                : d.list.map(c => (React.createElement("div", { key: c.name, className: 'line' },
                    React.createElement(Face, { name: c.name, src: c.faceImg, star: c.rarity }),
                    React.createElement("div", null,
                        React.createElement("strong", null, c.name),
                        React.createElement("small", null,
                            "\u6536\u5F55 ",
                            c.records.length,
                            " \u671F")),
                    React.createElement("em", null, c.records[0].version),
                    React.createElement("b", null, c.records[0].start))))))));
}

export { BannerCard as default };
