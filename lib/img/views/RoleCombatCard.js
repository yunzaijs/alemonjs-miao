import React from 'react';
import { Page, Empty, Metrics, Section, Face } from './CardKit.js';

function RoleCombatCard({ data: d }) {
    const run = d.has_data ? d.data?.[0] : null, s = run?.stat;
    const date = (t) => t && [t.year, t.month, t.day].join('.');
    return (React.createElement(Page, { title: '\u5E7B\u60F3\u771F\u5883\u5267\u8BD7', tag: '\u6F14\u51FA\u8BB0\u5F55', kind: 'battle theatre', uid: d.uid, meta: [date(run?.schedule?.start_date_time), date(run?.schedule?.end_date_time)].filter(Boolean).join(' — ') }, !s ? (React.createElement(Empty, null, "\u6682\u65E0\u6F14\u51FA\u8BB0\u5F55")) : (React.createElement(React.Fragment, null,
        React.createElement(Metrics, { items: [
                ['演出进度', '第 ' + s.max_round_id + ' 幕'],
                ['奇遇', s.heresy_count],
                ['幻剧之花', s.coin_num]
            ] }),
        React.createElement("div", { className: 'row playbill' },
            React.createElement("span", null,
                "\u89D2\u8272\u589E\u76CA ",
                s.avatar_bonus_num,
                " \u6B21"),
            React.createElement("span", null,
                "\u501F\u7528\u89D2\u8272 ",
                s.rent_cnt,
                " \u6B21")),
        d.has_detail_data ? (React.createElement(Section, { title: '\u6F14\u51FA\u9635\u5BB9' },
            React.createElement("div", { className: 'acts' }, run?.detail?.rounds_data?.map(r => (React.createElement("div", { key: r.round_id, className: 'paper' },
                React.createElement("h3", null,
                    "\u7B2C ",
                    r.round_id,
                    " \u5E55 ",
                    r.is_get_medal && '✦'),
                React.createElement("div", { className: 'party' }, r.avatars.map(a => (React.createElement(Face, { key: a.avatar_id, name: a.name, star: a.rarity, mark: a.level })))),
                React.createElement("small", null, r.avatars.map(a => a.name).join(' · ')))))))) : (React.createElement(Empty, null, "\u672A\u516C\u5F00\u6F14\u51FA\u8BE6\u60C5"))))));
}

export { RoleCombatCard as default };
