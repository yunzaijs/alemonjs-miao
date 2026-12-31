import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { expectation, percent } from '@src/model/miao/expectation';
import Expectation from '@src/img/views/Expectation';
import { libraryReply } from './libraryReply';
export default (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const text = (event.MessageText ?? '').trim();
  const d = expectation(text);
  const rail = text.includes('星铁'),
    game = rail ? '星铁' : '原神';
  const budget = typeof d === 'string' ? 180 : d.budget;
  const buttons: [string, string][] = [
    ['角色期望', '/' + game + '抽卡期望 ' + budget],
    [rail ? '光锥期望' : '武器期望', '/' + game + (rail ? '光锥' : '武器') + '期望 ' + budget]
  ];

  if (!rail) {
    buttons.push(['0命精1', '/原神0命精1期望 ' + budget]);
  }
  buttons.push(['喵喵帮助', '/喵喵帮助']);
  if (typeof d === 'string') {
    return libraryReply(event, false, buttons, d);
  }
  const fallback = [
    game + (d.copies ? d.copies - 1 + '命 + ' : '') + d.pool.name + ' · ' + budget + ' 抽 · 非官方估算',
    ...d.rows.map(x => x.title + ' ' + percent(x.chance) + ' · 平均 ' + x.mean.toFixed(1) + ' 抽')
  ].join('\n');

  return libraryReply(event, renderComponentIsHtmlToBuffer(Expectation, { data: d }), buttons, fallback);
};
