import { createEvent, type EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { exploreBoard, type Reader } from '@src/model/miao/exploreRank';
import ExploreRankCard from '@src/img/views/ExploreRankCard';
import { sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const match = miaoRouteRules.exploreRank.exec(e.MessageText.trim());

  if (!match) {
    return;
  }
  const [, name, action] = match;

  if (event.IsPrivate || e.name.startsWith('private.')) {
    return sendRows(event, false, [[['资料帮助', '/喵喵资料帮助']]], '探索排名仅限群或频道使用。');
  }
  const prefix = '/原神' + name;
  const other = name === '宝箱' ? '成就' : '宝箱';
  const menu: [string, string][][] = [
    [
      ['刷新', prefix + '排名'],
      ['提交成绩', prefix + '提交排名'],
      ['退出排名', prefix + '退出排名']
    ],
    [[other + '榜', '/原神' + other + '排名']]
  ];
  const read = Reflect.get(mhy, 'readExploreScore') as Reader | undefined;

  if (action === '提交排名' && typeof read !== 'function') {
    return sendRows(event, false, menu, '请更新 Mhy 后再提交探索成绩。');
  }
  const result = await exploreBoard(event, name === '宝箱' ? 'gsChest' : 'gsAchievement', action, read ?? (() => Promise.resolve(undefined))).catch(
    () => '探索统计暂时不可用，请稍后重试。'
  );

  if (typeof result === 'string') {
    return sendRows(event, false, menu, result);
  }

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(ExploreRankCard, { data: result }),
    menu,
    [name + ' · 本群排名', ...result.rows.map(r => r.rank + ' · UID 末四位 ' + r.suffix + ' · ' + r.label), '提交后公开成绩与 UID 末四位，可随时撤回。'].join(
      '\n'
    )
  );
};
