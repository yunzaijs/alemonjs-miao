import { miaoRouteRules } from '@src/constants/mihoyo';
import BannerCard from '@src/img/views/BannerCard';
import { getBannerHistory } from '@src/model/miao/bannerData.js';
import { characterMeta, reportArt, reportPage, reportBanner } from '@src/model/miao/report.js';
import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { rerunQuery, rerunText } from '@src/model/miao/rerun';
import RerunCard from '@src/img/views/RerunCard';
import { customAliases, scopeKey } from '@src/model/miao/roleAlias';
import { libraryReply, sendRows } from './libraryReply.js';

export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const text = e.MessageText ?? '';

  if (miaoRouteRules.rerun.test(text)) {
    let d = rerunQuery(text);

    if (d.error) {
      const custom = await customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '')).catch(() => []);

      if (custom.length) {
        d = rerunQuery(text, custom);
      }
    }
    if (d.error !== undefined) {
      return sendRows(event, false, d.actions, d.error);
    }
    const gallery = d.equipment ? (d.game === 'sr' ? 'lightCone' : 'weapon') : d.game;
    const icons = await reportArt(d.entries, gallery);

    return sendRows(event, renderComponentIsHtmlToBuffer(RerunCard, { data: d, faces: icons.map(row => row.faceImg) }), d.actions, rerunText(d));
  }
  const input = miaoRouteRules.banner.exec(text)?.groups?.character;
  const name = input ? (characterMeta(input)?.name ?? input) : undefined;
  const weapon = !name && text.includes('武器');
  const star = text.includes('四星') ? 4 : 5;
  const kind = weapon ? '武器' : '角色';
  const history = await getBannerHistory(weapon).catch(() => null);
  const help: [string, string] = ['面板帮助', '/喵喵面板帮助'];

  if (!history) {
    return libraryReply(
      event,
      false,
      [
        ['重试', text],
        ['资料帮助', '/喵喵资料帮助']
      ],
      '社区祈愿档案暂不可用，请稍后重试。'
    );
  }
  const filtered = history.list.filter(x => (name ? x.name === name : x.rarity === star));

  if (!filtered.length) {
    return libraryReply(event, false, [['角色档案', '/喵喵复刻统计'], help], '未收录' + (name ?? kind) + '的活动祈愿。' + history.source);
  }
  const page = reportPage(text, filtered, 12);
  const list = await reportArt(page.items, weapon ? 'weapon' : 'gs');
  const single = name ? list[0] : undefined;
  const { buttons } = page;

  if (single) {
    buttons.push(['角色图鉴', '/原神' + single.name + '图鉴'], ['角色档案', '/喵喵' + (single.rarity === 4 ? '四' : '五') + '星角色复刻统计']);
  } else {
    const other = star === 5 ? '四星' : '五星';
    const swap = weapon ? '角色' : '武器';

    buttons.push([other + kind, '/喵喵' + other + kind + '复刻统计'], [swap + '档案', '/喵喵' + (star === 4 ? '四星' : '五星') + swap + '复刻统计']);
  }
  buttons.push(help);
  const title = name ?? (star === 4 ? '四星' : '五星') + kind + '复刻统计';
  const poster = await reportBanner(single?.records ?? []);
  const data = {
    poster,
    title,
    list,
    single,
    page: page.label,
    total: single?.records.length ?? filtered.length,
    source: history.source,
    through: history.through
  };
  const lines = single
    ? single.records.map(x => x.version + ' · ' + x.start)
    : list.map(x => x.name + ' · ' + x.records[0].start + ' · 收录 ' + x.records.length + ' 期');

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(BannerCard, { data }).catch(() => false),
    buttons,
    [title, history.source, ...lines].join('\n')
  );
};
