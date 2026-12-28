import React from 'react';
import { Page, Metrics, Section, Face, Empty } from './CardKit.js';

function GachaStatCard({ data: d }) {
    return (React.createElement(Page, { game: d.game, title: d.game === 'sr' ? '跃迁统计' : '祈愿统计', tag: '\u62BD\u5361\u5206\u6790', kind: 'pools', uid: d.uid, meta: d.analyses.length ? d.notice : undefined },
        React.createElement(Metrics, { items: [
                ['累计抽数', d.totalCount],
                ['五星', d.totalFive],
                ['四星', d.totalFour]
            ] }),
        d.analyses.map(a => (React.createElement(Section, { key: a.gachaType, title: a.gachaTypeName, extra: (a.fiveStarCount > 12 ? '展示最近 12 个五星 · ' : '') + a.totalCount + ' 抽' },
            React.createElement("div", { className: 'paper' },
                React.createElement("div", { className: 'pool-body' },
                    React.createElement("div", { className: 'donut', style: {
                            background: 'conic-gradient(#c69754 0 ' +
                                (100 * a.fiveStarCount) / (a.totalCount || 1) +
                                '%,#9881b3 0 ' +
                                (100 * (a.fiveStarCount + a.fourStarCount)) / (a.totalCount || 1) +
                                '%,#7c9ec2 0)'
                        } },
                        React.createElement("div", null,
                            React.createElement("b", null, a.fiveStarAvg || '—'),
                            React.createElement("small", null, "\u5E73\u5747\u51FA\u91D1"))),
                    React.createElement("div", null,
                        ['五星', '四星', '三星'].map((l, i) => {
                            const n = [a.fiveStarCount, a.fourStarCount, a.threeStarCount][i];
                            return (React.createElement("div", { className: 'line', key: l },
                                React.createElement("i", null),
                                l,
                                React.createElement("b", null, n),
                                React.createElement("small", null,
                                    ((100 * n) / (a.totalCount || 1)).toFixed(1),
                                    "%")));
                        }),
                        React.createElement("div", { className: 'row' },
                            "\u5F53\u524D\u5DF2\u57AB",
                            React.createElement("b", null,
                                a.pityCount,
                                " \u62BD")))),
                React.createElement("div", { className: 'pull-icons' }, a.fiveStarList.slice(0, 12).map((x, i) => (React.createElement("div", { key: i },
                    React.createElement(Face, { game: d.game, name: x.name, src: x.faceImg, star: 5, mark: x.count }),
                    React.createElement("small", null, x.name))))))))),
        !d.analyses.length && React.createElement(Empty, null, d.notice ?? '暂无抽卡统计')));
}

export { GachaStatCard as default };
