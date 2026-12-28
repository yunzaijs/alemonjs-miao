import React from 'react';
import { Page, Section } from './CardKit.js';

const COMMAND_LIST = [
    { cmd: '/喵喵帮助', desc: '查看帮助菜单' },
    { cmd: '/胡桃面板', desc: '查看角色面板详情' },
    { cmd: '/喵喵更新面板', desc: '更新面板数据' },
    { cmd: '/胡桃天赋', desc: '查看角色天赋信息' },
    { cmd: '/胡桃命座', desc: '查看角色命座信息' },
    { cmd: '/胡桃资料', desc: '查看角色基础资料' },
    { cmd: '/喵喵圣遗物列表', desc: '查看圣遗物总览' },
    { cmd: '/喵喵深渊使用率', desc: '查看社区样本统计' },
    { cmd: '/胡桃排名', desc: '查看角色排名' },
    { cmd: '/喵喵设置', desc: '管理插件设置' }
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
