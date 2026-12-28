import React from 'react';
import { Page, Section } from './CardKit.js';

const SETTING_GROUPS = {
    profile: {
        title: '面板设置',
        items: [
            { key: 'profileApi', label: '面板数据源', desc: '面板服务API来源 (enka/miao)' },
            { key: 'profileCache', label: '面板缓存', desc: '缓存面板数据的时间 (分钟)' },
            { key: 'profileDmg', label: '面板伤害', desc: '面板详情是否显示伤害模拟' }
        ]
    },
    rank: {
        title: '排行设置',
        items: [
            { key: 'rankEnable', label: '排行开关', desc: '是否启用群内排行功能' },
            { key: 'rankLimit', label: '排行上限', desc: '排行榜展示上限条数' }
        ]
    },
    sys: {
        title: '系统设置',
        items: [
            { key: 'background', label: '背景模式', desc: '卡片背景显示模式 (0-4)' },
            { key: 'updateCheck', label: '更新检测', desc: '是否自动检测插件更新' }
        ]
    }
};
function AdminSettingsCard({ data }) {
    const groups = data.type && SETTING_GROUPS[data.type] ? { [data.type]: SETTING_GROUPS[data.type] } : SETTING_GROUPS;
    return (React.createElement(Page, { kind: 'settings', title: '\u55B5\u55B5\u8BBE\u7F6E', game: 'common', tag: '\u7BA1\u7406\u624B\u518C', compact: true }, Object.entries(groups).map(([k, g]) => (React.createElement(Section, { key: k, title: g.title, extra: g.items.length + ' 项' },
        React.createElement("div", { className: 'paper' }, g.items.map(x => (React.createElement("div", { key: x.key, className: 'line' },
            React.createElement("strong", null, x.label),
            React.createElement("span", null, x.desc),
            React.createElement("em", null, x.key))))))))));
}

export { AdminSettingsCard as default };
