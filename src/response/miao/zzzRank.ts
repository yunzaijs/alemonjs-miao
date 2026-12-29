import { createEvent, type EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { modes, modeOf, zzzBoard, type Reader } from '@src/model/miao/zzzRank';
import ZzzRankCard from '@src/img/views/ZzzRankCard';
import { sendRows } from './libraryReply';

type Button = [string, string];
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const [, text, action] = miaoRouteRules.zzzRank.exec(e.MessageText.trim()) ?? [];
  const mode = modeOf(text);
  const help: Button = ['社区帮助', '/喵喵社区帮助'];
  const towers: Button[] = Array.from({ length: 4 }, (_, i) => ['S' + (i + 1), '/绝区零爬塔S' + (i + 1) + '排名']);
  const menu: Button[][] = [
    [
      ['式舆', '/绝区零式舆排名'],
      ['危局', '/绝区零危局排名'],
      ['绝境', '/绝区零绝境排名'],
      ['拟境', '/绝区零拟境排名']
    ],
    [
      ['临界', '/绝区零临界排名'],
      ['启幕', '/绝区零启幕排名'],
      ['爬塔', '/绝区零爬塔排名']
    ]
  ];

  if (event.IsPrivate || e.name.startsWith('private.')) {
    return sendRows(event, false, [[help]], '绝区零排名仅限群或频道内使用。');
  }
  if (!mode) {
    return sendRows(event, false, [towers, menu[0], [help]], '请先选择爬塔赛季，各赛季独立排名。');
  }
  const name = modes[mode][0],
    prefix = '/绝区零' + name;
  const actions: Button[][] = [
    [
      ['刷新', prefix + '排名'],
      ['提交成绩', prefix + '提交排名'],
      ['退出排名', prefix + '退出排名']
    ],
    ...menu
  ];

  if (mode.startsWith('tower')) {
    actions.splice(1, 1, towers);
  }
  for (let i = 1; i < actions.length; i++) {
    actions[i] = actions[i].filter(([, cmd]) => cmd !== prefix + '排名');
  }
  const reader = Reflect.get(mhy, 'readZzzChallenge') as Reader | undefined;

  if (action === '提交排名' && typeof reader !== 'function') {
    return sendRows(event, false, [[help]], '请更新 Mhy 后再提交绝区零战绩。');
  }
  const result = await zzzBoard(event, mode, action, reader ?? (() => Promise.resolve(undefined))).catch(() => '战绩服务暂不可用，请稍后重试。');

  if (typeof result === 'string') {
    return sendRows(event, false, actions, result);
  }
  const fallback = [
    name + ' · 群内排名',
    ...result.rows.map(x => x.rank + ' · UID 末四位 ' + x.suffix + ' · ' + x.label + ' ' + x.detail),
    result.total ? '仅统计本群主动提交的战绩' : '暂无本群成绩，提交后公开成绩与 UID 末四位。'
  ];

  return sendRows(event, renderComponentIsHtmlToBuffer(ZzzRankCard, { data: result }), actions, fallback.join('\n'));
};
