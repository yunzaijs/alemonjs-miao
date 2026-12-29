import React from 'react';
import { Page, Section } from './CardKit.js';

const box = { background: 'var(--paper)', color: 'var(--ink)', padding: '16px 22px', borderRadius: 14, fontSize: 23, marginBottom: 10 };
function GsRouteCard({ data: d }) {
    const p = d.selected;
    const type = d.estimate ? d.currency + '预估' : d.abyss ? '深境螺旋攻略' : d.character ? '突破材料' : d.hunt ? '讨伐路线' : '采集路线';
    const status = [d.stale ? '使用缓存' : '', d.unavailable ? d.unavailable + ' 个合集未响应' : ''].filter(Boolean).join(' · ');
    return (React.createElement(Page, { game: d.game, kind: 'map-guide', title: d.name + ' · ' + type, tag: '\u7C73\u6E38\u793E\u653B\u7565', meta: p ? p.author + ' · ' + p.date : d.estimate ? '米游社 · 版本统计' : d.abyss ? '深境螺旋 · 版本索引' : '提瓦特 · 路线索引', footer: status ||
            (d.estimate
                ? '作者估算 · 月卡、活动和探索完成度会影响实际收益'
                : d.abyss
                    ? '米游社作者攻略 · 请核对版本与当期敌人配置'
                    : '攻略由米游社作者发布 · 地图点位以当前游戏版本为准') },
        React.createElement(Section, { title: p ? (d.estimate ? '作者统计图' : d.abyss ? '攻略配图' : '路线配图') : '匹配攻略', extra: d.page + ' / ' + d.pages + ' 页' }, p ? (React.createElement("div", { style: box },
            React.createElement("b", null, p.title),
            d.preview.icon.startsWith('data:image/') ? (React.createElement("img", { style: { display: 'block', marginTop: 14, width: '100%', maxHeight: 4000, objectFit: 'contain', borderRadius: 8 }, src: d.preview.icon })) : (React.createElement("p", null, "\u914D\u56FE\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u67E5\u770B\u4F5C\u8005\u539F\u5E16\u3002")),
            React.createElement("div", { style: { marginTop: 12, fontSize: 18, color: 'var(--accent)' } }, p.url))) : (React.createElement(React.Fragment, null,
            d.missing && React.createElement("div", { style: box }, "\u539F\u653B\u7565\u5DF2\u4E0D\u5728\u5F53\u524D\u7D22\u5F15\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002"),
            d.rows.map((r, i) => (React.createElement("div", { key: r.url, style: box },
                React.createElement("b", null,
                    (d.page - 1) * 6 + i + 1,
                    ". ",
                    r.title),
                React.createElement("div", { style: { marginTop: 8, fontSize: 19, color: 'var(--accent)' } },
                    r.author,
                    " \u00B7 ",
                    r.date,
                    " \u00B7 ",
                    r.images.length,
                    " \u5F20")))),
            !d.total && (React.createElement("div", { style: box },
                d.unavailable
                    ? '部分来源不可用，暂未找到相关攻略。'
                    : d.estimate
                        ? '未检索到相符的' + d.currency + '统计图。'
                        : d.abyss
                            ? '未检索到该版本的深渊攻略。'
                            : '暂无匹配攻略，可通过下方按钮查询点位。',
                d.specialty && ' 角色特产为' + d.specialty + '。')))))));
}

export { GsRouteCard as default };
