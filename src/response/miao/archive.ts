import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { archiveQuery } from '@src/model/miao/archive';
import ArchiveCard from '@src/img/views/ArchiveCard';
import { libraryReply } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const buttons: [string, string][] = [];
  const text = (e.MessageText ?? '').trim();
  let data;

  try {
    data = await archiveQuery(text, event.UserId);
  } catch (err) {
    const reason = err instanceof Error && /^(未修改|请提供|该查询)/.test(err.message) ? err.message : '暂时无法读取资料，请检查百科连接或清单存储。';

    return libraryReply(event, false, [['喵喵帮助', '/喵喵帮助']], reason);
  }
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await Promise.all([
      prepare(data.rows, /敌人|怪物/.test(data.base) ? (data.game === 'sr' ? 'srMonster' : 'monster') : undefined),
      prepare(data.monster?.drops ?? [], data.game === 'sr' ? 'srMaterial' : 'material')
    ]);
  } else {
    [...data.rows, ...(data.monster?.drops ?? [])].forEach(x => {
      x.icon = '';
    });
  }
  if (data.page > 1) {
    buttons.push(['上一页', data.base + ' 第' + (data.page - 1) + '页']);
  }
  if (data.page < data.pages) {
    buttons.push(['下一页', data.base + ' 第' + (data.page + 1) + '页']);
  }
  if (!data.monster && !data.body && data.progress === undefined) {
    const story = data.title === '故事全文';
    const prefix = story
      ? data.game === 'sr'
        ? '/星铁角色故事 '
        : '/原神角色故事 '
      : data.title === '敌人图鉴'
        ? '/原神敌人图鉴 '
        : data.game === 'sr'
          ? '/星铁书籍 '
          : '/原神书籍 ';

    for (const x of data.rows.slice(0, 2)) {
      buttons.push([x.name.slice(0, 10), prefix + x.id + (story ? ' ' + data.base.slice(data.base.indexOf(' ') + 1).trim() : '')]);
    }
  }
  if (data.title === '角色故事') {
    const name = data.rows[0].name;
    const game = data.game === 'sr' ? '/星铁' : '/原神';

    buttons.push(['全文', game + '角色故事 ' + name], ['语音', game + name + '语音列表']);
  }
  buttons.push(['喵喵帮助', '/喵喵帮助']);
  const fallback = [
    data.title,
    data.header,
    data.monster
      ? [...data.monster.fields.map(x => x.join(' ')), data.monster.drops.map(x => x.name).join('、')].join('\n')
      : (data.body ?? (data.rows.length ? data.rows.map(x => x.name + ' ' + x.note).join('\n') : data.hint))
  ].join('\n');

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(ArchiveCard, { data }).catch(() => false),
    buttons,
    fallback
  );
};
