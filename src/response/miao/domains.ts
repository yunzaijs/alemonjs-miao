import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { domainList } from '@src/model/miao/domains';
import DomainCard from '@src/img/views/DomainCard';
import { sendRows } from './libraryReply';
export default (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const d = domainList(e.MessageText ?? '');
  const nav: [string, string][] = [];

  if (d.page > 1) {
    nav.push(['上一页', '/喵喵查看副本别名 第' + (d.page - 1) + '页']);
  }
  if (d.page < d.pages) {
    nav.push(['下一页', '/喵喵查看副本别名 第' + (d.page + 1) + '页']);
  }
  nav.push(['喵喵帮助', '/喵喵帮助']);
  const actions = d.items.map((x): [string, string] => [x.name, '/喵喵刷副本 ' + x.name]);

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(DomainCard, { data: d }),
    [actions.slice(0, 3), actions.slice(3), nav],
    d.items.map(x => x.name + '（' + x.aliases.join('、') + '） ' + x.sets.join(' / ')).join('\n')
  );
};
