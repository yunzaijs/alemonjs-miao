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
  const action = miaoRouteRules.rankAdmin.exec(e.MessageText)?.[1];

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
  if (action === '重置') {
    const count = (await resetRank(guildId, null)) + (await resetZzzRank(event)) + (await resetExploreRank(event));

    return reply(`已重置本群排名，清除 ${count} 个榜单。`);
  }
  const enabled = action === '开启';

  await setRankConfig(guildId, { status: enabled ? 0 : 1 });
  links.unshift(enabled ? ['关闭排名', '/喵喵排名关闭'] : ['开启排名', '/喵喵排名开启']);

  return reply(`已${action}本群排名功能。`);
};
