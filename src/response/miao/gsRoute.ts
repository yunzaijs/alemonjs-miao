import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { routeReport } from '@src/model/miao/gsRoute';
import GsRouteCard from '@src/img/views/GsRouteCard';
import { sendRows } from './libraryReply';
type Button = [string, string];
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
  const text = e.MessageText.trim();
  const game = (['gs', 'sr', 'zzz', 'bh3'] as const).find(x => miaoRouteRules[(x + 'Estimate') as `${typeof x}Estimate`].test(text));
  const g = game
    ? miaoRouteRules[(game + 'Estimate') as `${typeof game}Estimate`].exec(text)?.groups
    : (miaoRouteRules.gsAbyssGuide.exec(text)?.groups ?? miaoRouteRules.gsRoute.exec(text)?.groups);

  if (!g) {
    return;
  }
  const data = await routeReport(g, /刷新|更新/.test(text.split(' 来源')[0]), game);
  const p = data.selected;
  const prepare = getArtworkLoader(mhy);

  if (data.preview.icon && typeof prepare === 'function') {
    await prepare([data.preview]).catch(() => {
      data.preview.icon = '';
    });
  }
  const estimateCmd = '/' + data.prefix + (g.version ?? '') + data.currency + '预估';
  const base = data.estimate
    ? estimateCmd + ' 来源'
    : data.abyss
      ? '/原神' + data.name + '深渊攻略' + (g.source ?? '') + ' 来源'
      : '/原神' + g.name + g.kind + ' 来源';
  const key = base + (p ? p.url.split('/').pop() : '列表');
  const rows: Button[][] = [],
    nav: Button[] = [];

  if (data.page > 1) {
    nav.push(['上一页', key + ' 第' + (data.page - 1) + '页']);
  }
  if (data.page < data.pages) {
    nav.push(['下一页', key + ' 第' + (data.page + 1) + '页']);
  }
  if (p && data.total > 1) {
    nav.push(['其他攻略', base + '列表']);
  }
  if (nav.length) {
    rows.push(nav);
  }
  if (p) {
    const links: Button[] = [['作者原帖', p.url]];

    if (data.original) {
      links.push(['原图', data.original]);
    }
    rows.push(links);
  } else {
    const items = data.rows.map((x, i) => [String(i + 1 + (data.page - 1) * 6), base + x.url.split('/').pop()] as Button);

    while (items.length) {
      rows.push(items.splice(0, 3));
    }
  }
  const tools: Button[] = [];

  if (data.estimate) {
    if (g.version) {
      tools.push(['近期预估', '/' + data.currency + '预估']);
    }
    if (!data.total) {
      tools.push(['刷新预估', '/' + data.prefix + '刷新' + (g.version ?? '') + data.currency + '预估']);
    }
  } else if (data.abyss) {
    if (!data.total) {
      tools.push(['刷新攻略', '/原神刷新' + data.name + '深渊攻略' + (g.source ?? '')]);
    }
    if (g.source) {
      tools.push(['全部来源', '/原神' + data.name + '深渊攻略 来源列表']);
    }
  } else if (data.character) {
    if (data.specialty) {
      tools.push(['特产路线', '/原神' + data.specialty + '采集路线'], ['升级材料', '/原神' + data.name + '材料']);
    }
  } else {
    tools.push(['地图点位', '/原神' + data.name + '在哪里']);
  }
  if (!data.estimate && !data.abyss) {
    tools.push(['官方地图', 'https://act.mihoyo.com/ys/app/interactive-map/index.html']);
  }
  if (tools.length) {
    rows.push(tools);
  }
  const fallback = (p ? [p] : data.rows).map((x, i) => (p ? '' : (data.page - 1) * 6 + i + 1 + '. ') + x.title + '\n' + x.author + '\n' + x.url).join('\n\n');

  return sendRows(event, render(GsRouteCard, { data }), rows, fallback || '暂未找到相关攻略。');
};
