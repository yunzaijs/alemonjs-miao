import { createEvent, type EventsEnum } from 'alemonjs';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { trialPull } from '@src/model/miao/trialPull';
import { reportArt } from '@src/model/miao/report';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import TrialCard from '@src/img/views/TrialCard';
import { sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [, title, kind, action, name] = miaoRouteRules.trialPull.exec(e.MessageText) ?? [];
  const game = title === '原神' ? 'gs' : 'sr';
  const base = '/喵喵' + title + '模拟' + kind;
  const buttons: [string, string][][] = [
    [
      ['单抽', base + '单抽'],
      ['十连', base + '十连'],
      ['记录', base + '记录']
    ]
  ];

  if (kind === (game === 'gs' ? '光锥' : '武器')) {
    return sendRows(event, false, [[['帮助', '/喵喵帮助']]], '原神使用武器池，星铁使用光锥池。');
  }
  const r = await trialPull([event.Platform, event.BotId ?? '', event.UserId], game, kind === '角色' ? 'role' : 'gear', action, name).catch(
    () => '模拟存档暂不可用。'
  );

  if (typeof r === 'string') {
    return sendRows(event, false, buttons, r);
  }
  const choices: [string, string][] = r.b.five.map((item, i) => [
    (kind === '武器' ? '定轨' : '切换') + (i + 1),
    base + (kind === '武器' ? '定轨 ' : '切换 ') + item
  ]);

  while (choices.length) {
    buttons.push(choices.splice(0, 2));
  }
  if (kind === '武器' && r.target) {
    buttons.push([['取消定轨', base + '取消定轨']]);
  }
  const art = await reportArt(
    r.draws.filter(x => x.star > 3 && !x.name.startsWith('常驻')),
    kind === '角色' ? game : game === 'gs' ? 'weapon' : 'lightCone'
  ).catch(() => []);
  const low = await reportArt(
    r.draws.filter(x => x.star === 3),
    game === 'gs' ? 'weapon' : 'lightCone'
  ).catch(() => []);
  const icons = Object.fromEntries([...art, ...low].map(x => [x.name, x.faceImg]));

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(TrialCard, { data: { ...r, icons } }),
    buttons,
    '模拟 · ' + (r.target || '未定轨') + '\n' + r.draws.map(x => x.name).join('、')
  );
};
