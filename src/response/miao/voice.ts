import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { voice, languages } from '@src/model/miao/voice';
import { reportArt } from '@src/model/miao/report';
import VoiceCard from '@src/img/views/VoiceCard';
import { sendRows } from './libraryReply';
type Button = [string, string];
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const d = await voice(e.MessageText.trim()).catch(() => '角色语音资料暂不可用，请稍后重试。');
  const help: Button = ['资料帮助', '/喵喵资料帮助'];

  if (typeof d === 'string') {
    return sendRows(event, false, [/暂不可用/.test(d) ? [['重试', e.MessageText.trim()], help] : [help]], d);
  }
  const prefix = (d.game === 'sr' ? '/星铁' : '/原神') + d.name + (d.lang === '中' ? '' : d.lang + '语') + '语音';
  const list = prefix + '列表';
  const actions: Button[][] = [];
  const line = d.selected;

  if (line) {
    const listen: Button[] = [];

    for (const l of [d.lang, ...languages.filter(x => x !== d.lang)]) {
      const url = line.links[l];

      if (url) {
        listen.push([l + '配试听', url]);
      }
    }
    if (listen.length) {
      actions.push(listen);
    }
    const nav: Button[] = [];

    if (line.index > 1) {
      nav.push(['上一条', prefix + ' ' + (line.index - 1)]);
    }
    if (line.index < d.total) {
      nav.push(['下一条', prefix + ' ' + (line.index + 1)]);
    }
    nav.push(['随机一条', prefix], ['返回列表', list + ' 第' + Math.ceil(line.index / 6) + '页']);
    actions.push(nav);
  } else {
    const links = d.rows.map((x): Button => [x.index + ' ' + x.title.slice(0, 6), prefix + ' ' + x.index]);

    actions.push(links.slice(0, 3));
    if (links.length > 3) {
      actions.push(links.slice(3));
    }
    const cmd = list + (d.term ? ' ' + d.term : '') + ' 第';
    const nav: Button[] = [];

    if (d.page > 1) {
      nav.push(['上一页', cmd + (d.page - 1) + '页']);
    }
    if (d.page < d.pages) {
      nav.push(['下一页', cmd + (d.page + 1) + '页']);
    }
    nav.push(['随机一条', prefix], help);
    actions.push(nav);
  }
  const [art] = await reportArt([{ name: d.name }], d.game);

  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(VoiceCard, { data: { ...d, icon: art.faceImg } }),
    actions,
    [d.name + ' · 角色语音', ...d.rows.map(x => x.index + ' ' + x.title + (line ? '\n' + x.text : ''))].join('\n')
  );
};
