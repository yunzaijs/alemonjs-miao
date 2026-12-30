import { randomBytes } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { resetExploreRank } from '@src/model/miao/exploreRank';
/**
 * 排名管理 — 开启/关闭/重置排名 (机器人主人专用)
 * 命令: /喵喵排名开启、/喵喵排名关闭、/喵喵排名重置
 */
import { libraryReply } from './libraryReply';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { resetZzzRank, rankRoom } from '@src/model/miao/zzzRank';
import { resetRank, setRankConfig } from '@src/model/miao/profileRank';
import { createEvent, EventsEnum } from 'alemonjs';

export default async (e: EventsEnum) => {
  const match = miaoRouteRules.rankAdmin.exec(e.MessageText);
  const action = match?.[1] ?? match?.[2];

  if (!action) {
    return;
  }
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const guildId = rankRoom(event);
  const links: [string, string][] = [
    ['排行设置', '/喵喵排名设置'],
    ['管理帮助', '/喵喵管理帮助']
  ];
  const reply = (text: string) => libraryReply(event, false, links, text);

  if (!guildId) {
    return reply('请在群聊或频道中管理排名。');
  }
  if (!event.IsMaster) {
    return reply('仅机器人主人可以管理排名。');
  }
  if (action.endsWith('重置')) {
    const code = match?.[3] ?? randomBytes(10).toString('hex');
    const key = 'data:alemonjs-miao:rank-confirm:' + JSON.stringify([event.Platform, event.BotId ?? event.Target?.BotId, guildId, event.UserId, code]);
    const db = getIoRedis();

    if (action === '重置') {
      await db.set(key, '1', 'EX', 60);

      return libraryReply(
        event,
        false,
        [
          ['确认重置', '/喵喵排名确认重置 ' + code],
          ['取消', '/喵喵排名取消重置 ' + code]
        ],
        '确认重置本群排名？\n\n将清空角色、星布、绝区零和探索榜单。\n操作无法撤销，请在 60 秒内确认。'
      );
    }
    if (!(await db.del(key))) {
      return reply('确认已失效，请重新发起重置。');
    }
    if (action === '取消重置') {
      return reply('已取消，榜单未变更。');
    }
    const count = (await resetRank(guildId, null)) + (await resetZzzRank(event)) + (await resetExploreRank(event));

    return reply(`已重置本群排名，清除 ${count} 个榜单。`);
  }
  const enabled = action === '开启';

  await setRankConfig(guildId, { status: enabled ? 0 : 1 });
  links.unshift(enabled ? ['关闭排名', '/喵喵排名关闭'] : ['开启排名', '/喵喵排名开启']);

  return reply(`已${action}本群排名功能。`);
};
