import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { theaterStage, eligibleActors } from '@src/model/miao/theaterStage';
import TheaterStageCard from '@src/img/views/TheaterStageCard';
import { cardAvatars } from '@src/model/miao/cardData';
import { getArtworkLoader } from '@src/model/miao/artwork';
import TheaterRoster from '@src/img/views/TheaterRoster';
import { libraryReply, sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const d = theaterStage(miaoRouteRules.theaterStage.exec(e.MessageText?.trim() ?? '')?.groups?.month);
  const help: [string, string] = ['喵喵帮助', '/喵喵帮助'];

  if (typeof d === 'string') {
    return libraryReply(event, false, [help], d);
  }
  const buttons: [string, string][] = [];

  if (e.MessageText.includes('阵容分析')) {
    const userId = event.UserId;
    const response = await mhy.queryMihoyoApi({ game: 'gs', userId, api: 'character', body: {} });

    if (!response.success || !response.uid) {
      return libraryReply(event, false, [help], response.message ?? '请先绑定原神账号。');
    }
    const page = Number(miaoRouteRules.theaterStage.exec(e.MessageText)?.groups?.page ?? 1);
    const data = eligibleActors(d, cardAvatars('gs', response.data), page);
    const nav: [string, string][] = [];
    const base = '/原神' + d.month + '剧诗阵容分析 第';

    if (data.page > 1) {
      nav.push(['上页', base + (data.page - 1) + '页']);
    }
    if (data.page < data.pages) {
      nav.push(['下页', base + (data.page + 1) + '页']);
    }
    const prepare = getArtworkLoader(mhy);

    if (prepare) {
      await prepare(
        data.items.filter(a => !a.icon?.startsWith('data:')),
        'gs'
      ).catch(() => undefined);
    }
    const image = await render(TheaterRoster, { data }).catch(() => false);

    if ((await mhy.getUserMainUid(userId, 'gs')) !== response.uid) {
      return libraryReply(event, false, [help], '角色已切换，请重新查询。');
    }

    return sendRows(
      event,
      image ? Promise.resolve(image) : false,
      [nav, [['舞台', '/原神' + d.month + '剧诗舞台'], ['练度', '/原神练度'], help]],
      d.month + ' · 达标 ' + data.ready + '/' + data.total + '\n' + data.items.map(a => a.name + ' Lv.' + a.level).join('、')
    );
  }
  buttons.push(['练度', '/原神' + d.month + '剧诗阵容分析']);
  if (d.previous) {
    buttons.push(['上期', '/原神' + d.previous + '剧诗舞台']);
  }
  if (d.next) {
    buttons.push(['下期', '/原神' + d.next + '剧诗舞台']);
  }
  if (typeof Reflect.get(mhy, 'sendMihoyoCard') === 'function') {
    buttons.push(['角色练度', '/原神练度'], ['本期战绩', '/原神剧诗']);
  }
  buttons.push(help);

  return libraryReply(
    event,
    render(TheaterStageCard, { data: d }),
    buttons,
    [d.month + ' 剧诗舞台', ...d.rows.map(r => r.title + ' Lv.' + r.level + ' ' + r.enemies.join('、'))].join('\n')
  );
};
