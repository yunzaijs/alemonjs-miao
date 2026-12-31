import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { getArtworkLoader } from '@src/model/miao/artwork';
import { cook, furnishing, type Recipe } from '@src/model/miao/recipe';
import RecipeCard from '@src/img/views/RecipeCard';
import { sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const [, type, name, count, requested] = miaoRouteRules.recipe.exec(e.MessageText) ?? [];
  const buttons: [string, string][][] = [
    [
      ['养成帮助', '/喵喵养成帮助'],
      ['资料帮助', '/喵喵资料帮助']
    ]
  ];
  const reply = (msg: string) => sendRows(event, false, buttons, msg);
  let data: Recipe | string;
  let uid: string | undefined;

  if (type.startsWith('摹本')) {
    if (!event.name.startsWith('private.')) {
      return reply('摹数仅限私聊，请私聊发送 /喵喵摹本预算 加上洞天摹数。');
    }
    if (count || !/^\d{10,15}$/.test(name)) {
      return reply('请在指令后提供 10 至 15 位洞天摹数。');
    }
    const query = Reflect.get(mhy, 'queryBlueprint');

    if (typeof query !== 'function') {
      return reply('请更新米哈游插件以读取本人摹本。');
    }
    const r = await query(event.UserId, name).catch(() => undefined);

    if (!r?.uid) {
      return reply(r?.error ?? '摹本暂不可用。');
    }
    uid = r.uid;
    const list: Recipe['items'] = type === '摹本摆设' ? r.furniture : r.materials;

    buttons.unshift([
      ['摆设', '/喵喵摹本摆设 ' + name],
      ['预算', '/喵喵摹本预算 ' + name]
    ]);
    if (!list?.length) {
      return reply('已取得摆设，暂未返回有效材料预算。');
    }
    const pages = Math.ceil(list.length / 12),
      page = Math.min(pages, Math.max(1, Number(requested ?? 1)));
    const cmd = '/喵喵' + type + ' ' + name + ' 第';
    const nav: [string, string][] = [];

    if (page > 1) {
      nav.push(['上页', cmd + (page - 1) + '页']);
    }
    if (page < pages) {
      nav.push(['下页', cmd + (page + 1) + '页']);
    }
    if (nav.length) {
      buttons.push(nav);
    }
    data = {
      title: '尘歌壶',
      tag: type,
      meta: list.length + ' 种 · ' + page + ' / ' + pages + ' 页',
      items: list.slice((page - 1) * 12, page * 12),
      footer: '米游社养成计算器 · 按分享清单计算'
    };
  } else {
    if (requested) {
      return reply('单件预算请在名称后填写数量 1–999。');
    }
    const n = Number(count ?? 1);

    data = type === '家具预算' ? await furnishing(name, n).catch(() => '摆设资料暂不可用。') : cook(name, n);
  }
  if (typeof data === 'string') {
    return reply(data);
  }
  const prepare = getArtworkLoader(mhy, '配方');

  if (prepare) {
    await prepare(data.items, 'material').catch(() => undefined);
  }
  for (const x of data.items) {
    if (!x.icon?.startsWith('data:image/')) {
      delete x.icon;
    }
  }
  const image = await renderComponentIsHtmlToBuffer(RecipeCard, { data }).catch(() => false);

  if (uid && (await mhy.getUserMainUid(event.UserId, 'gs')) !== uid) {
    return reply('当前角色已变化，请重新查询。');
  }

  return sendRows(event, image ? Promise.resolve(image) : false, buttons, data.title + '\n' + data.items.map(x => x.name + ' ×' + x.num).join('\n'));
};
