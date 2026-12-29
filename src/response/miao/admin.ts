import { getUserMainUid } from 'alemonjs-mhy';
import { panelDiagnostics, clearOwnedPanels } from '@src/model/miao/profileCache';
import { profileKey } from '@src/model/miao/profileBackup';
import { readRankConfig } from '@src/model/miao/profileRank';
import { libraryReply } from './libraryReply';
import { release } from '@src/model/miao/release';
import AdminSettingsCard, { settingsGroups, type AdminSettingsData } from '@src/img/views/AdminSettingsCard';
import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

/** 映射设置类型关键词 */
function mapCfgType(raw: string): string {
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

export default async (e: EventsEnum) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  if (e.MessageText.endsWith('面板诊断')) {
    const lines = panelDiagnostics();

    return libraryReply(
      event,
      false,
      [
        ['来源', '/喵喵面板设置'],
        ['帮助', '/喵喵面板帮助']
      ],
      ['面板来源 · 本进程 · 北京时间', ...(lines.length ? lines : ['暂未请求展示柜。'])].join('\n')
    );
  }
  if (e.MessageText.endsWith('面板缓存')) {
    const game = e.MessageText.includes('星铁') ? 'sr' : 'gs';
    const help: [string, string] = ['面板帮助', '/喵喵面板帮助'];

    if (!event.name.startsWith('private.')) {
      return libraryReply(event, false, [help], '请私聊清理本人的面板缓存。');
    }
    const uid = await getUserMainUid(event.UserId, game);

    if (!uid) {
      return libraryReply(event, false, [help], '当前游戏未绑定 UID。');
    }
    const count = clearOwnedPanels(profileKey(event, game, uid, 'recent'));

    return libraryReply(event, false, [help], '已清除本人当前角色的 ' + count + ' 份面板缓存，备份与快照保留。');
  }
  if (e.MessageText.endsWith('更新日志')) {
    return libraryReply(
      event,
      false,
      [
        ['版本信息', '/喵喵版本'],
        ['喵喵帮助', '/喵喵帮助']
      ],
      [
        release.name + ' · v' + release.version,
        '· 增加原神与星铁抽卡期望估算',
        '· 分开显示社区使用率、出场率和持有率',
        '· 祈愿档案支持角色、武器分类与分页',
        '· 设置页显示当前群排行开关和展示上限'
      ].join('\n')
    );
  }
  const type = mapCfgType(e.MessageText);
  const guild = e.name.startsWith('private.') ? undefined : (e as EventsEnum & { GuildId?: string }).GuildId;
  const rank = guild && (!type || type === 'rank') ? await readRankConfig(guild).catch(() => undefined) : undefined;
  const data: AdminSettingsData = { type, rank, inGroup: !!guild };
  const text = settingsGroups(data)
    .map(g => [g.title, ...g.items.map(([label, desc, value]) => label + ' · ' + value + '　' + desc)].join('\n'))
    .join('\n');

  const links: [string, string][] =
    type === 'sys'
      ? [
          ['账号中心', '/米游社帮助'],
          ['游戏战绩', '/米哈游帮助'],
          ['版本信息', '/喵喵版本']
        ]
      : type === 'profile'
        ? [
            ['诊断', '/喵喵面板诊断'],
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
