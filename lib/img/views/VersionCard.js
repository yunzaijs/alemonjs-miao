import React from 'react';
import { Page, Section } from './CardKit.js';

const COMMAND_LIST = [
    { cmd: '#喵喵帮助', desc: '查看帮助菜单' },
    { cmd: '#xxx面板', desc: '查看角色面板详情' },
    { cmd: '#更新面板', desc: '更新面板数据' },
    { cmd: '#xxx天赋', desc: '查看角色天赋信息' },
    { cmd: '#xxx命座', desc: '查看角色命座信息' },
    { cmd: '#xxx资料', desc: '查看角色基础资料' },
    { cmd: '#圣遗物列表', desc: '查看圣遗物总览' },
    { cmd: '#练度统计', desc: '查看角色练度统计' },
    { cmd: '#深渊', desc: '查看深渊战绩' },
    { cmd: '#武器', desc: '查看武器列表' },
    { cmd: '#角色卡片', desc: '查看角色卡片' },
    { cmd: '#日历', desc: '查看活动日历' },
    { cmd: '#喵喵设置', desc: '管理插件设置' }
];
function VersionCard({ data: d }) {
    return (React.createElement(Page, { kind: 'version', game: 'common', title: d.name, tag: '\u7248\u672C\u4FE1\u606F', meta: d.author },
        React.createElement("div", { className: 'paper release' },
            React.createElement("b", null, d.version),
            React.createElement("p", null, d.description)),
        React.createElement(Section, { title: '\u6307\u4EE4\u7D22\u5F15' },
            React.createElement("div", { className: 'index' }, COMMAND_LIST.map(c => (React.createElement("div", { key: c.cmd },
                React.createElement("strong", null, c.cmd.replace('xxx', '角色名')),
                React.createElement("span", null, c.desc))))))));
}

export { VersionCard as default };
