import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { poolHistory, poolLines } from '@src/model/miao/poolHistory';
import { customAliases, scopeKey } from '@src/model/miao/roleAlias';
import { reportArt } from '@src/model/miao/report';
import PoolHistoryCard from '@src/img/views/PoolHistoryCard';
import { sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const text = e.MessageText.trim();
  let data = poolHistory(text);

  if (!data.total && !data.help && !data.item) {
    const custom = await customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []);

    if (custom.length) {
      data = poolHistory(text, custom);
    }
  }
  const names = data.full ? [...new Set(data.shown.flatMap(x => x.row.char5))] : [];
  const icons = await reportArt(
    names.map(name => ({ name })),
    data.game
  );
  const faces = Object.fromEntries(icons.map(x => [x.name, x.faceImg]));

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(PoolHistoryCard, { data, faces }),
    data.actions,
    [data.title, data.status, data.label, ...poolLines(data)].filter(Boolean).join('\n')
  );
};
