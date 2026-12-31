import { guideReply } from './guideReply';
import { getUserMainUid } from 'alemonjs-mhy';
import { panelDiagnostics, clearOwnedPanels } from '@src/model/miao/profileCache';
import { profileKey } from '@src/model/miao/profileBackup';
import { readRankConfig } from '@src/model/miao/profileRank';
import { libraryReply } from './libraryReply';
import { release } from '@src/model/miao/release';
import AdminSettingsCard, { settingsGroups, type AdminSettingsData } from '@src/img/views/AdminSettingsCard';
import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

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

    return guideReply(
      event,
      {
        title: '面板诊断',
        tag: '数据源状态',
        meta: '当前机器人进程 · 北京时间',
        footer: '/喵喵面板设置',
        groups: [
          {
            title: '展示柜请求',
            extra: lines.length ? lines.length + ' 个来源' : '暂无记录',
            rows: lines.length
              ? lines.map(line => {
                  const [label, ...detail] = line.split(' · ');

                  return [label, detail.join(' · ')];
                })
              : [['暂未请求展示柜', '先查询一次角色面板，再回来查看来源和最近成功时间。', '/原神面板']]
          }
        ]
      },
      [
        [
          ['刷新', '/喵喵面板诊断'],
          ['来源', '/喵喵面板设置'],
          ['帮助', '/喵喵面板帮助']
        ]
      ]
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
    return guideReply(
      event,
      {
        title: '更新日志',
        tag: 'v' + release.version,
        meta: release.name,
        footer: '/喵喵版本',
        groups: [
          {
            title: '功能更新',
            rows: [
              ['抽卡期望', '估算原神祈愿和星铁跃迁所需的抽数。'],
              ['社区统计', '分开展示使用率、出场率和持有率。'],
              ['祈愿档案', '按角色池、武器池分类，支持翻页查看。'],
              ['群内排行', '设置页可查看当前群的排行开关和展示上限。']
            ]
          }
        ]
      },
      [
        [
          ['版本信息', '/喵喵版本'],
          ['帮助', '/喵喵帮助']
        ]
      ]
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
