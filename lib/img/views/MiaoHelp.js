import React from 'react';
import { Page, Section } from './CardKit.js';

const HELP_LIST = [
    {
        topic: '社区',
        group: '星布谷地',
        list: [
            { title: '/星布喵喵帮助', desc: '成长记录、周报与群内排行' },
            { title: '/星布保存快照', desc: '仅本人保存，用 /星布成长对比 查看变化' },
            { title: '/星布提交排名', desc: '公开昵称与指标，用 /星布退出排名 移除' }
        ]
    },
    {
        topic: '面板',
        group: '角色面板与评分',
        list: [
            { title: '/喵喵面板', desc: '查看面板列表，更新用 /喵喵更新面板' },
            { title: '/原神备份面板', desc: '私聊保存摘要，支持 /星铁面板变化、/原神恢复面板' },
            { title: '/胡桃伤害', desc: '/胡桃低血蒸发伤害、/甘雨融化伤害、/希儿再现伤害' },
            { title: '/胡桃面板', desc: '查看角色面板、装备与评分' },
            { title: '/喵喵圣遗物列表', desc: '星铁使用 /星铁遗器列表' }
        ]
    },
    {
        topic: '社区',
        group: '社区样本统计',
        list: [
            { title: '/喵喵深渊使用率', desc: '也可用 /喵喵幽境危战使用率' },
            { title: '/喵喵角色持有率', desc: '深渊样本，命座仅统计登场角色' },
            { title: '/喵喵深渊出场率', desc: '出场数除以有效样本数' },
            { title: '/喵喵角色命座统计', desc: '按登场角色平均命座排序' }
        ]
    },
    {
        topic: '面板',
        group: '圣遗物模拟',
        list: [
            { title: '/喵喵查看副本别名', desc: '用 /喵喵刷副本 绝缘 在两套圣遗物中随机刷取' },
            { title: '/喵喵刷圣遗物 绝缘 时之沙', desc: '可省略套装与部位，重刷替换上次记录' },
            { title: '/喵喵强化圣遗物', desc: '强化 4 级，也可用一键强化圣遗物' },
            { title: '/喵喵查看上次圣遗物', desc: '查看模拟词条与双暴分，不计入排行' }
        ]
    },
    {
        topic: '资料',
        group: '百科与个人清单',
        list: [
            { title: '/原神成就缺项 天地万象', desc: '按个人标记筛选，非游戏账号进度' },
            { title: '/原神成就标记 昨日重现', desc: '多个名称用逗号隔开，成就取消可撤销' },
            { title: '/原神敌人图鉴 火斧丘丘暴徒', desc: '按名称、类型或元素检索' },
            { title: '/原神书籍 野猪公主', desc: '书名查询与翻页阅读' },
            { title: '/原神书籍全文 蒙德', desc: '搜索本地已索引正文' },
            { title: '/星铁书籍 寄给荣的信', desc: '阅读物同样支持全文检索' }
        ]
    },
    {
        topic: '资料',
        group: '资料检索与对比',
        list: [
            { title: '/原神猜角色', desc: '四选一，支持 /星铁猜角色、/原神猜角色帮助' },
            { title: '/原神角色筛选 火 五星', desc: '按星级、属性和武器或命途筛选' },
            { title: '/原神材料反查 霓裳花', desc: '列出使用该材料的角色' },
            { title: '/星铁角色对比 希儿 景元', desc: '比较基础属性与培养材料' },
            { title: '/星铁文本检索 量子', desc: '检索角色简介与技能文本' },
            { title: '/原神声优查询 陶典', desc: '中日配音演员检索' },
            { title: '/原神生日查询 7月', desc: '按月份或月日查角色生日' }
        ]
    },
    {
        topic: '资料',
        group: '图鉴与养成',
        list: [
            { title: '/胡桃图鉴', desc: '角色图鉴，也可用 /希儿图鉴' },
            { title: '/胡桃天赋', desc: '也可用 /胡桃命座、/胡桃资料' },
            { title: '/希儿行迹', desc: '也可用 /希儿星魂、/希儿素材' },
            { title: '/喵喵天空之翼武器图鉴', desc: '满级属性、技能与培养材料' },
            { title: '/喵喵查看装备 魔女', desc: '按套装或武器别名查询' },
            { title: '/星铁于夜色中光锥图鉴', desc: '命途、叠影技能与晋阶材料' },
            { title: '/胡桃素材', desc: '查看角色突破和天赋材料' },
            { title: '/喵喵霓裳花在哪里', desc: '查询地图资源位置' }
        ]
    },
    {
        topic: '社区',
        group: '群排行与互动',
        list: [
            { title: '/胡桃排名', desc: '只读查询，双暴榜用 /胡桃双暴排名' },
            { title: '/胡桃提交排名', desc: '向本群公开该角色的 UID 与分数' },
            { title: '/胡桃退出排名', desc: '撤回本人提交的该角色记录' },
            { title: '/群最强胡桃', desc: '查看群内最高分角色面板' },
            { title: '/喵喵老婆', desc: '随机角色，也可用 /喵喵老公' },
            { title: '戳一戳', desc: '戳机器人发送随机角色卡片' }
        ]
    },
    {
        topic: '面板',
        group: '抽卡与卡池',
        list: [
            { title: '/原神抽卡期望 180', desc: '可加 已垫30 必出，武器用 /原神武器期望' },
            { title: '/喵喵抽卡记录', desc: '私聊发送祈愿或跃迁记录链接导入' },
            { title: '/喵喵抽卡统计', desc: '星铁使用 /星铁抽卡统计' },
            { title: '/喵喵复刻统计', desc: '社区档案，单角色用 /胡桃复刻统计' },
            { title: '/喵喵四星武器复刻统计', desc: '可切换星级与角色档案' }
        ]
    },
    {
        topic: '管理',
        group: '管理与素材',
        list: [
            { title: '/喵喵排名开启', desc: '开启本群排名，限机器人主人' },
            { title: '/喵喵排名关闭', desc: '关闭本群排名，限机器人主人' },
            { title: '/喵喵排名重置', desc: '清空本群排名，限机器人主人' },
            { title: '/喵喵安装素材', desc: '查看可选素材，限机器人主人' },
            { title: '/喵喵设置', desc: '面板来源与账号服务入口' },
            { title: '/喵喵排行设置', desc: '在群内查看开关与展示上限' },
            { title: '/喵喵更新日志', desc: '查看当前版本的功能变化' },
            { title: '/喵喵帮助', desc: '查看指令，版本用 /喵喵版本' }
        ]
    }
];
const topics = {
    面板: {
        icon: 'profile',
        title: '面板与抽卡',
        description: '角色评分、模拟与抽卡',
        actions: [
            ['原神面板', '/原神面板'],
            ['星铁面板', '/星铁面板'],
            ['抽卡统计', '/原神抽卡统计']
        ]
    },
    资料: {
        icon: 'wiki',
        title: '图鉴与检索',
        description: '书籍、成就与角色对比',
        actions: [
            ['胡桃图鉴', '/胡桃图鉴'],
            ['角色对比', '/星铁角色对比 希儿 景元'],
            ['材料反查', '/原神材料反查 霓裳花']
        ]
    },
    社区: {
        icon: 'community',
        title: '社区与排行',
        description: '星布成长与群内排行',
        actions: [
            ['星布成长', '/星布喵喵帮助'],
            ['深渊使用率', '/喵喵深渊使用率'],
            ['角色持有率', '/喵喵角色持有率']
        ]
    },
    管理: {
        icon: 'settings',
        title: '管理与素材',
        description: '设置、版本与可选素材',
        actions: [
            ['查看设置', '/喵喵设置'],
            ['排行状态', '/喵喵排行设置'],
            ['版本信息', '/喵喵版本']
        ]
    }
};
const home = [
    {
        topic: '',
        group: '常用查询',
        list: [
            { title: '/原神面板', icon: 'gs', desc: '展示柜与角色评分' },
            { title: '/星铁面板', icon: 'sr', desc: '展示柜与遗器评分' },
            { title: '/胡桃图鉴', icon: 'role', desc: '天赋、命座与养成' },
            { title: '/星铁抽卡期望 120', icon: 'jade', desc: '角色或光锥概率估算' },
            { title: '/星铁抽卡统计', icon: 'jade', desc: '私聊发送跃迁记录链接导入' },
            { title: '/星布喵喵帮助', icon: 'hyg', desc: '成长记录与群排行' },
            { title: '/喵喵深渊使用率', icon: 'abyss', desc: '社区样本统计' }
        ]
    },
    {
        topic: '',
        group: '分类手册',
        list: Object.entries(topics).map(([topic, info]) => ({ icon: info.icon, title: '/喵喵' + topic + '帮助', desc: info.description }))
    }
];
const shortcuts = Object.entries(topics).map(([key, t]) => [t.title, '/喵喵' + key + '帮助']);
function guideContent(topic = '') {
    const info = topics[topic];
    const full = topic === '完整';
    const title = info?.title ?? (full ? '喵喵完整手册' : '喵喵帮助');
    const groups = info ? HELP_LIST.filter(g => g.topic === topic) : full ? HELP_LIST : home;
    const meta = info?.description ?? (full ? '角色名与游戏名可替换，按需发送下方指令' : '角色面板 · 图鉴资料 · 抽卡分析 · 社区排行');
    const back = ['喵喵帮助', '/喵喵帮助'];
    const buttons = info
        ? [[...info.actions, back]]
        : full
            ? [[...shortcuts, back]]
            : [
                shortcuts,
                [
                    ['星布成长', '/星布喵喵帮助'],
                    ['完整指令', '/喵喵完整帮助'],
                    ['账号与战绩', '/米哈游帮助']
                ]
            ];
    const footer = info || full ? '/喵喵帮助　返回首页' : '/喵喵完整帮助　全部指令';
    return { title, groups, meta, buttons, footer };
}
function MiaoHelp({ topic = '', icons = {} } = {}) {
    const { title, groups, meta, footer } = guideContent(topic);
    return (React.createElement(Page, { kind: 'guide', title: title, game: 'common', tag: topic === '完整' ? '全部指令' : topic ? '分类手册' : '指令导航', meta: meta, footer: footer }, groups.map((g, i) => (React.createElement(Section, { key: g.group, title: g.group, extra: String(i + 1).padStart(2, '0') },
        React.createElement("div", { className: 'paper commands' }, g.list.map(x => (React.createElement("div", { key: x.title, className: x.icon && icons[x.icon] ? 'with-icon' : undefined },
            x.icon && icons[x.icon] && React.createElement("img", { src: icons[x.icon], alt: '' }),
            React.createElement("strong", null, x.title),
            React.createElement("small", null, x.desc))))))))));
}

export { MiaoHelp as default, guideContent };
