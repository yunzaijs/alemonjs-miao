import { readRankConfig } from '../../model/miao/profileRank.js';
import { libraryReply } from './libraryReply.js';
import { release } from '../../model/miao/release.js';
import AdminSettingsCard, { settingsGroups } from '../../img/views/AdminSettingsCard.js';
import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

function mapCfgType(raw) {
    if (/面板|profile/.test(raw)) {
        return 'profile';
    }
    if (/排行|排名|rank/.test(raw)) {
        return 'rank';
    }
    if (/系统|sys/.test(raw)) {
        return 'sys';
    }
    return '';
}
var admin = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    if (e.MessageText.endsWith('更新日志')) {
        return libraryReply(event, false, [
            ['版本信息', '/喵喵版本'],
            ['喵喵帮助', '/喵喵帮助']
        ], [
            release.name + ' · v' + release.version,
            '· 增加原神与星铁抽卡期望估算',
            '· 分开显示社区使用率、出场率和持有率',
            '· 祈愿档案支持角色、武器分类与分页',
            '· 设置页显示当前群排行开关和展示上限'
        ].join('\n'));
    }
    const type = mapCfgType(e.MessageText);
    const guild = e.name.startsWith('private.') ? undefined : e.GuildId;
    const rank = guild && (!type || type === 'rank') ? await readRankConfig(guild).catch(() => undefined) : undefined;
    const data = { type, rank, inGroup: !!guild };
    const text = settingsGroups(data)
        .map(g => [g.title, ...g.items.map(([label, desc, value]) => label + ' · ' + value + '　' + desc)].join('\n'))
        .join('\n');
    const links = type === 'sys'
        ? [
            ['账号中心', '/米游社帮助'],
            ['游戏战绩', '/米哈游帮助'],
            ['版本信息', '/喵喵版本']
        ]
        : type === 'profile'
            ? [
                ['原神面板', '/原神面板'],
                ['星铁面板', '/星铁面板'],
                ['面板帮助', '/喵喵面板帮助']
            ]
            : type === 'rank'
                ? [['社区帮助', '/喵喵社区帮助']]
                : [
                    ['面板来源', '/喵喵面板设置'],
                    ['排行状态', '/喵喵排行设置'],
                    ['关联服务', '/喵喵系统设置']
                ];
    if (type) {
        links.push(['全部设置', '/喵喵设置']);
    }
    links.push(['管理帮助', '/喵喵管理帮助']);
    return libraryReply(event, renderComponentIsHtmlToBuffer(AdminSettingsCard, { data }), links, text);
};

export { admin as default };
