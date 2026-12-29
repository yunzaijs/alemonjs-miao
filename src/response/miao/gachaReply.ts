import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { prepareReport, pullReport } from '@src/model/miao/pullReport';
import PullReportCard from '@src/img/views/PullReportCard';
import { miaoRouteRules } from '@src/constants/mihoyo';
import GachaReceipt from '@src/img/views/GachaReceipt';
import GachaDetailCard from '@src/img/views/GachaDetailCard';
import GachaStatCard from '@src/img/views/GachaStatCard';
import * as mhy from 'alemonjs-mhy';
import { prepareGachaArt, analyzeAllGacha, parseGachaLink, queryGacha } from '@src/model/miao/gachaLog.js';
import type { MiaoEvent } from '../mw.js';
import { createEvent } from 'alemonjs';

import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { missingUidReply, libraryReply } from './libraryReply.js';

function parseGachaType(text: string, game: string): number {
  const msg = text.replace(/(!|！|\/|#|＃|喵喵|星铁|抽卡|记录|祈愿|分析|池)/g, '');

  if (game === 'sr') {
    if (/常驻/.test(msg)) {
      return 1;
    }

    if (/联动武器|武器联动|联动光锥|光锥联动/.test(msg)) {
      return 22;
    }

    if (/联动角色|角色联动/.test(msg)) {
      return 21;
    }

    if (/武器|光锥/.test(msg)) {
      return 12;
    }

    return 11;
  }

  if (/常驻/.test(msg)) {
    return 200;
  }

  if (/武器/.test(msg)) {
    return 302;
  }

  if (/集录/.test(msg)) {
    return 500;
  }

  return 301;
}

export async function gachaReply(e: MiaoEvent, detail: boolean) {
  const text = e.MessageText ?? '';
  const sync = miaoRouteRules.gachaSync.exec(text)?.groups;
  const payload = sync?.payload ?? text;
  const archive = sync?.payload && (payload.startsWith('[') || payload.startsWith('{')) ? payload : undefined;
  const importing = /^https?:/i.test(payload);

  if (importing || archive) {
    e.MessageText = '[喵喵 抽卡授权 已隐藏]';
  }
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const hint = (msg: string) => libraryReply(event, false, [['喵喵帮助', '/喵喵帮助']], msg);

  if (sync && !event.name.startsWith('private.')) {
    return hint('仅支持私聊更新抽卡记录。如已发送链接或记录，请撤回。');
  }
  if (importing && e.name !== 'private.message.create') {
    return hint('抽卡链接含有授权信息，请撤回并仅在私聊中发送。');
  }
  const access = importing ? parseGachaLink(payload) : null;

  if (importing && !access) {
    return hint('请复制完整的原神祈愿、星铁跃迁或绝区零调频记录链接，单独私聊发送。');
  }
  const command = sync ? text.slice(0, sync.payload ? text.length - sync.payload.length : text.length) : '';

  if ((sync?.game === '星铁' && command.includes('祈愿')) || (sync && sync.game !== '星铁' && command.includes('跃迁'))) {
    return hint('请使用原神祈愿或星铁跃迁指令。');
  }
  const target = sync?.game === '星铁' ? 'sr' : 'gs';

  if (sync && access && access.game !== target) {
    return hint('链接与指定游戏不一致，请核对指令。');
  }
  if (access?.game === 'zzz') {
    const { replyZzzGacha } = await import('./zzzGacha');

    return replyZzzGacha(event, '', access);
  }
  const game = sync ? target : (access?.game ?? (/星铁/.test(text) || e.miao?.game === 'sr' ? 'sr' : 'gs'));
  const uid = await mhy.getUserMainUid(event.UserId, game);
  const prefix = game === 'sr' ? '/星铁' : '/原神';

  if (!uid) {
    return missingUidReply(event, game, 'gacha');
  }
  const pool = detail || (!sync && !importing && /常驻|联动|武器|光锥|角色|集录|up/.test(text)) ? parseGachaType(text, game) : undefined;

  if (!sync && !importing && (game === 'gs' ? /联动|光锥/ : /集录/).test(text)) {
    return hint('当前游戏没有此卡池，请核对游戏名称。');
  }
  const current = async () => (await mhy.getUserMainUid(event.UserId, game)) === uid;
  const result = await queryGacha(event.UserId, uid, game, access ?? undefined, pool, { archive, current });

  if (!(await current())) {
    return hint('绑定角色已变化，请重新查询。');
  }
  const { pools, notice } = result;

  if (sync) {
    const buttons: [string, string][] = [
      ['全部统计', prefix + '抽卡统计'],
      ['角色记录', prefix + '抽卡记录']
    ];

    if (!result.receipt) {
      return libraryReply(event, false, buttons, notice || '请私聊发送完整官方记录链接，或在导入指令后粘贴含 UID 的历史 JSON。');
    }
    const rows = result.receipt;
    const fallback = rows.map(r => r.name + ' · 读取 ' + r.received + ' · 新增 ' + r.added + ' · 累计 ' + r.total).join('\n');

    return libraryReply(event, renderComponentIsHtmlToBuffer(GachaReceipt, { data: { uid, game, archive: !!archive, rows } }), buttons, fallback);
  }
  if (!importing && /版本池?统计|四星分析|全部记录/.test(text)) {
    const data = pullReport(game, pools, text, pool);
    const nav: [string, string][] = data.buttons;

    if (data.mode === 'version') {
      if (data.version) {
        nav.push(['全部', prefix + '版本统计']);
      } else {
        for (const row of data.items.slice(0, 3)) {
          const v = row.title.match(/^\d+\.\d+/)?.[0];

          if (v && v.length <= 4) {
            nav.push([v, prefix + v + '版本统计']);
          }
        }
      }
    } else {
      const base = text.replace(/(?:四星分析|全部记录)(?:\s*第\d+页)?$/, '');
      const cmd = base === prefix || base === '/喵喵' ? prefix + '角色' : base;

      nav.push(['四星', cmd + '四星分析'], ['全部', cmd + '全部记录'], ['五星', cmd + '记录']);
    }
    nav.push(['统计', prefix + '抽卡统计']);
    await prepareReport(data);
    const image = await renderComponentIsHtmlToBuffer(PullReportCard, { data: { ...data, uid, notice } }).catch(() => false);

    if (!(await current())) {
      return hint('绑定角色已变化，请重新查询。');
    }
    const fallback = [notice, data.title, data.label, ...data.items.map(r => r.title + ' ' + r.amount + data.unit + ' · ' + r.desc)].filter(Boolean).join('\n');

    return libraryReply(event, image ? Promise.resolve(image) : false, nav, fallback);
  }
  const summary = analyzeAllGacha(pools, game, pool);
  const actions: [string, string][] = [
    [detail ? '统计' : '记录', prefix + (detail ? '抽卡统计' : '抽卡记录')],
    ['帮助', '/喵喵帮助']
  ];
  const distribution = detail && /分析|出金分布/.test(text);

  if (!distribution) {
    actions.push(['分布', detail ? text.replace(/(?:祈愿|记录)(?:\s*第\d+页)?$/, '分析') : prefix + '出金分布']);
  }
  if (detail) {
    const base = text.replace(/(?:分析|记录|祈愿|出金分布)(?:\s*第\d+页)?$/, '');
    const cmd = /跃迁$|祈愿$/.test(base) ? prefix + '角色' : base;

    actions.push(['四星', cmd + '四星分析'], ['全部', cmd + '全部记录']);
  } else {
    actions.push(['版本', prefix + '版本统计']);
  }
  const analysis = summary.analyses[0];
  const pages = detail && analysis ? Math.ceil(analysis.fiveStarCount / 12) : 0;
  const page = Math.max(1, Math.min(pages, Number(text.match(/第(\d+)页$/)?.[1] ?? 1)));

  if (detail && analysis) {
    analysis.fiveStarList = analysis.fiveStarList.slice((page - 1) * 12, page * 12);
    const base = text.replace(/\s*第\d+页$/, '');

    if (page < pages) {
      actions.unshift(['下一页', base + ' 第' + (page + 1) + '页']);
    }
    if (page > 1) {
      actions.unshift(['上一页', base + ' 第' + (page - 1) + '页']);
    }
  }
  const empty = notice || '暂无记录，请私聊发送' + (game === 'sr' ? '星铁跃迁' : '原神祈愿') + '记录链接。';
  const data = { uid, game, ...summary, notice: summary.totalCount ? notice : empty };
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    await prepareGachaArt(summary.analyses, game, (items, kind) => prepare(items, kind));
  }
  const image =
    detail && summary.analyses.length
      ? renderComponentIsHtmlToBuffer(GachaDetailCard, { data: { ...data, analysis, distribution, page, pages } })
      : renderComponentIsHtmlToBuffer(GachaStatCard, { data });
  const fallback = summary.totalCount
    ? [
        notice,
        prefix.slice(1) + ' UID ' + uid,
        ...summary.analyses.map(
          a => a.gachaTypeName + ' ' + a.totalCount + ' 抽 · 五星 ' + a.fiveStarCount + ' · 已垫 ' + a.pityLabel + ' · 平均 ' + (a.fiveStarAvg || '—')
        )
      ]
        .filter(Boolean)
        .join('\n')
    : empty;

  return libraryReply(
    event,
    image.catch(() => false),
    actions,
    fallback
  );
}
