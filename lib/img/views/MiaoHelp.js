import React from 'react';
import { Page, Section } from './CardKit.js';

const HELP_LIST = [
    {
        group: '面板与数据查询',
        list: [
            { title: '#面板 #更新面板', desc: '查看已获取面板的角色列表' },
            { title: '#角色名面板 #角色名伤害', desc: '查看角色详细面板与装备' },
            { title: '#圣遗物列表 #角色名圣遗物', desc: '查看圣遗物列表或角色遗器评分' },
            { title: '#练度统计 #角色统计', desc: '查看角色练度统计' },
            { title: '#角色卡片 #星铁角色卡片', desc: '绝区零用 #绝区零角色卡片' },
            { title: '#卡片 #星铁卡片', desc: '绝区零用 #绝区零卡片' }
        ]
    },
    {
        group: '深渊与挑战',
        list: [
            { title: '#深渊 #本期深渊', desc: '查看深渊/混沌回忆数据' },
            { title: '#幻想真境剧诗', desc: '幻想真境剧诗数据' },
            { title: '#幽境危战', desc: '幽境危战数据' },
            { title: '#深渊出场率 #深渊使用率', desc: '查看深渊角色出场/使用统计' },
            { title: '#角色持有率 #角色命座', desc: '查看角色持有率、命座分布' },
            { title: '#月谕圣牌 #幻想卡片', desc: '查看月谕圣牌/幻想卡片' }
        ]
    },
    {
        group: '资料与图鉴',
        list: [
            { title: '#角色名天赋 #角色名命座', desc: '查看角色天赋、命座、星魂资料' },
            { title: '#星铁希儿行迹 #星铁希儿星魂', desc: '星铁技能和星魂，培养用 #星铁希儿素材' },
            { title: '#角色名图鉴', desc: '查看角色图鉴信息' },
            { title: '#武器 #五星武器 #四星武器', desc: '查看武器列表' },
            { title: '#武器名武器图鉴', desc: '查看武器/光锥图鉴详情' },
            { title: '#角色名素材', desc: '查看角色升级所需素材' },
            { title: '#今日素材 #明日素材', desc: '查看今日/明日素材' },
            { title: '#日历 #星铁日历', desc: '绝区零用 #绝区零日历' },
            { title: '#霓裳花在哪里', desc: '查看地图资源位置' }
        ]
    },
    {
        group: '老婆/老公与排行',
        list: [
            { title: '#老婆 #老公', desc: '查看老婆、老公' },
            { title: '#角色名排行 #双爆排行', desc: '查看角色群内排名' },
            { title: '#最强角色名', desc: '查看群内最强角色面板' }
        ]
    },
    {
        group: '抽卡与卡池',
        list: [
            { title: '#抽卡记录 #角色池记录', desc: '查看抽卡记录分析' },
            { title: '#抽卡统计 #角色池统计', desc: '查看抽卡统计数据' },
            { title: '#角色卡池 #武器卡池', desc: '查看复刻卡池历史统计' },
            { title: '戳一戳', desc: '戳一戳发送随机角色卡片' }
        ]
    },
    {
        group: '管理与素材',
        list: [
            { title: '/喵喵安装素材', desc: '选择头像包或星铁图标包' },
            { title: '#开启排名 #关闭排名', desc: '开启或关闭群内排名功能' },
            { title: '#喵喵设置', desc: '配置喵喵功能' },
            { title: '#上传胡桃面板图', desc: '删除示例 #删除胡桃面板图1' },
            { title: '#喵喵帮助 #喵喵版本', desc: '查看帮助与版本信息' }
        ]
    }
];
function MiaoHelp() {
    return (React.createElement(Page, { kind: 'guide', title: '\u55B5\u55B5\u6307\u4EE4\u624B\u518C', game: 'common', tag: '\u4F7F\u7528\u6307\u5357', meta: '\u539F\u795E \u00B7 \u661F\u7A79\u94C1\u9053 \u00B7 \u7EDD\u533A\u96F6' }, HELP_LIST.map((g, i) => (React.createElement(Section, { key: g.group, title: g.group, extra: String(i + 1).padStart(2, '0') },
        React.createElement("div", { className: 'paper commands' }, g.list.map(x => (React.createElement("div", { key: x.title },
            React.createElement("strong", null, x.title),
            React.createElement("small", null, x.desc))))))))));
}

export { MiaoHelp as default };
