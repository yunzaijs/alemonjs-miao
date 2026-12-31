import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { miaoRouteRules, isStarRailCharacterQuery } from '@src/constants/mihoyo';
import { createEvent, type EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { equipmentAliasRows } from '@src/model/miao/equipmentAlias';
import { customAliases, scopeKey } from '@src/model/miao/roleAlias';
import { reportPage } from '@src/model/miao/report';
import EquipmentAliases from '@src/img/views/EquipmentAliases';
import { libraryReply } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const text: string = e.MessageText.trim();
  const sig = miaoRouteRules.signature.exec(text)?.groups;
  const sr = text.slice(1).startsWith('星铁') || isStarRailCharacterQuery(text);
  const game = sr ? 'sr' : 'gs';
  const base = sr ? '/星铁' : '/原神';
  const type = sr ? '光锥' : '武器';
  const list = base + '查看' + type + '别名';

  if (sig?.action) {
    return (await import('./weaponWiki.js')).weaponQuery(e, base + sig.character + '专武' + type + sig.action);
  }
  const term = sig
    ? sig.character + '专武'
    : text
        .slice(list.length)
        .replace(/\s+第\d+页$/, '')
        .trim();
  const custom = term && !sig ? await customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []) : [];
  const rows = equipmentAliasRows(game, term, custom);

  if (!rows.length) {
    return libraryReply(event, false, [['全部别名', list]], '没有找到对应的装备别名，可尝试名称片段或其他角色名。');
  }
  const { items, label, buttons } = reportPage(text, rows, 8);
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepare(items, sr ? 'lightCone' : 'weapon').catch(() => undefined);
  }
  if (items.length === 1) {
    const command = base + items[0].name + type;

    buttons.push(['装备图鉴', command + '图鉴'], ['养成计算', command + '养成']);
  }
  if (term) {
    buttons.push(['全部别名', list]);
  }
  buttons.push(['面板帮助', '/喵喵面板帮助']);

  return libraryReply(
    event,
    render(EquipmentAliases, { data: { game, term, total: rows.length, items, label } }),
    buttons,
    [label, ...items.map(i => [i.name, ...i.words].join(' · '))].join('\n')
  );
};
