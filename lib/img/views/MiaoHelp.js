import React from 'react';
import { Page, Section } from './CardKit.js';

const HELP_LIST = [
    {
        group: '星布谷地',
        list: [
            { title: '/星布喵喵帮助', desc: '成长记录、周报与群内排行' },
            { title: '/星布保存快照', desc: '仅本人保存，用 /星布成长对比 查看变化' },
            { title: '/星布提交排名', desc: '公开昵称与指标，用 /星布退出排名 移除' }
        ]
    },
    {
        group: '角色面板与评分',
        list: [
            { title: '/喵喵面板', desc: '查看面板列表，更新用 /喵喵更新面板' },
            { title: '/胡桃面板', desc: '查看角色面板、装备与评分' },
            { title: '/喵喵圣遗物列表', desc: '星铁使用 /星铁遗器列表' }
        ]
    },
    {
        group: '社区样本统计',
        list: [
            { title: '/喵喵深渊使用率', desc: '也可用 /喵喵幽境危战使用率' },
            { title: '/喵喵角色持有率', desc: '查看深渊样本持有率与平均命座' }
        ]
    },
    {
        group: '圣遗物模拟',
        list: [
            { title: '/喵喵刷圣遗物 绝缘 时之沙', desc: '可省略套装与部位，重刷替换上次记录' },
            { title: '/喵喵强化圣遗物', desc: '强化 4 级，也可用一键强化圣遗物' },
            { title: '/喵喵查看上次圣遗物', desc: '查看模拟词条与双暴分，不计入排行' }
        ]
    },
    {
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
        group: '资料检索与对比',
        list: [
            { title: '/原神角色筛选 火 五星', desc: '按星级、属性和武器或命途筛选' },
            { title: '/原神材料反查 霓裳花', desc: '列出使用该材料的角色' },
            { title: '/星铁角色对比 希儿 景元', desc: '比较基础属性与培养材料' },
            { title: '/星铁文本检索 量子', desc: '检索角色简介与技能文本' },
            { title: '/原神声优查询 陶典', desc: '中日配音演员检索' },
            { title: '/原神生日查询 7月', desc: '按月份或月日查角色生日' }
        ]
    },
    {
        group: '图鉴与养成',
        list: [
            { title: '/胡桃图鉴', desc: '角色图鉴，也可用 /希儿图鉴' },
            { title: '/胡桃天赋', desc: '也可用 /胡桃命座、/胡桃资料' },
            { title: '/希儿行迹', desc: '也可用 /希儿星魂、/希儿素材' },
            { title: '/喵喵天空之翼武器图鉴', desc: '满级属性、技能与培养材料' },
            { title: '/喵喵查看装备 魔女', desc: '按套装或武器别名查询' },
            { title: '/星铁于夜色中光锥图鉴', desc: '命途、叠影技能与晋阶材料' },
            { title: '/胡桃素材', desc: '查看角色培养材料' },
            { title: '/喵喵霓裳花在哪里', desc: '查询地图资源位置' }
        ]
    },
    {
        group: '群排行与互动',
        list: [
            { title: '/胡桃排名', desc: '双爆排名用 /胡桃双爆排名' },
            { title: '/群最强胡桃', desc: '查看群内最高分角色面板' },
            { title: '/喵喵老婆', desc: '随机角色，也可用 /喵喵老公' },
            { title: '戳一戳', desc: '戳机器人发送随机角色卡片' }
        ]
    },
    {
        group: '抽卡与卡池',
        list: [
            { title: '/喵喵抽卡记录', desc: '私聊发送祈愿或跃迁记录链接导入' },
            { title: '/喵喵抽卡统计', desc: '星铁使用 /星铁抽卡统计' },
            { title: '/喵喵复刻统计', desc: '单角色使用 /胡桃复刻统计' }
        ]
    },
    {
        group: '管理与素材',
        list: [
            { title: '/喵喵排名开启', desc: '开启本群排名，限机器人主人' },
            { title: '/喵喵排名关闭', desc: '关闭本群排名，限机器人主人' },
            { title: '/喵喵排名重置', desc: '清空本群排名，限机器人主人' },
            { title: '/喵喵安装素材', desc: '查看可选素材，限机器人主人' },
            { title: '/喵喵设置', desc: '查看插件设置' },
            { title: '/喵喵帮助', desc: '查看指令，版本用 /喵喵版本' }
        ]
    }
];
function MiaoHelp() {
    return (React.createElement(Page, { kind: 'guide', title: '\u55B5\u55B5\u6307\u4EE4\u624B\u518C', game: 'common', tag: '\u4F7F\u7528\u6307\u5357', meta: '\u901A\u7528\u6307\u4EE4\u52A0\u300C\u55B5\u55B5\u300D\uFF0C\u6E38\u620F\u540D\u6216\u89D2\u8272\u540D\u53EF\u76F4\u63A5\u67E5\u8BE2' }, HELP_LIST.map((g, i) => (React.createElement(Section, { key: g.group, title: g.group, extra: String(i + 1).padStart(2, '0') },
        React.createElement("div", { className: 'paper commands' }, g.list.map(x => (React.createElement("div", { key: x.title },
            React.createElement("strong", null, x.title),
            React.createElement("small", null, x.desc))))))))));
}

export { MiaoHelp as default };
