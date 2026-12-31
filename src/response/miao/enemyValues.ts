import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { enemyValues } from '@src/model/miao/enemyValues';
import { targetLevel } from '@src/model/miao/enemyLevel';
import EnemyValues from '@src/img/views/EnemyValues';
import { libraryReply } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'private.interaction.create', 'message.create', 'interaction.create'] });
  const input = miaoRouteRules.enemyValues.exec(e.MessageText.trim())?.[1] ?? '';
  const data = enemyValues(input, await targetLevel(event, 'gs'));

  if (typeof data === 'string') {
    return libraryReply(event, false, [['示例', '/原神敌人属性 无相之火 90级']], data);
  }
  const base = '/原神敌人属性 ' + data.title + ' ' + data.level + '级';

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(EnemyValues, { data }),
    [
      ['敌人图鉴', '/原神敌人图鉴 ' + data.title],
      ['基础', base],
      ['双人', base + ' 2人'],
      ['四人', base + ' 4人']
    ],
    data.title + ' Lv.' + data.level + ' 生命值 ' + data.hp.text + ' 攻击力 ' + data.atk.text
  );
};
