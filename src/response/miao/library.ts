import { createEvent, EventsEnum } from 'alemonjs';
import { libraryReply } from './libraryReply';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { libraryQuery } from '@src/model/miao/library';
import LibraryCard from '@src/img/views/LibraryCard';

export default (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const data = libraryQuery(e.MessageText ?? '');
  const buttons: [string, string][] = [];

  if (data.page > 1) {
    buttons.push(['上一页', data.base + ' 第' + (data.page - 1) + '页']);
  }
  if (data.page < data.pages) {
    buttons.push(['下一页', data.base + ' 第' + (data.page + 1) + '页']);
  }
  buttons.push(['喵喵帮助', '/喵喵帮助']);
  const fallback = data.total
    ? [
        data.base,
        ...data.items.map(({ role, detail }) => [role.name, ...role.tags, data.compare ? role.stats.join(' / ') : '', detail].filter(Boolean).join(' · '))
      ].join('\n')
    : data.hint;
  const image = renderComponentIsHtmlToBuffer(LibraryCard, { data }).catch(() => false);

  return libraryReply(event, image, buttons, fallback);
};
