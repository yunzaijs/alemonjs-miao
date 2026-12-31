import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import * as mhy from 'alemonjs-mhy';
import { queryGacha, ZZZ_GACHA_TYPES, type Access, type GachaReader } from '@src/model/miao/gachaLog';
import { frequencyReport, order } from '@src/model/miao/zzzGacha';
import ZzzGachaCard from '@src/img/views/ZzzGachaCard';
import { sendRows } from './libraryReply';

type Button = [string, string];
const prefix = '/绝区零';
const help: Button = ['调频帮助', prefix + '调频帮助'];
const refresh: Button = ['刷新记录', prefix + '刷新抽卡记录'];
const overview: Button = ['六频段', prefix + '抽卡分析'];
const record: Button = ['全部记录', prefix + '调频记录'];

type Open = (user: string, uid: string) => Promise<GachaReader | undefined>;

export async function replyZzzGacha(event: EventsEnum, text: string, access?: Access) {
  const info = /帮助|链接/.test(text) && !/更新|刷新/.test(text);
  const syncing = /刷新|更新/.test(text);
  const hint = (msg: string) => sendRows(event, false, [[help, ['我的UID', '/绝区零uid']]], msg);

  if (info) {
    return sendRows(
      event,
      render(ZzzGachaCard, { data: null }),
      [
        [refresh, overview, record],
        [
          ['账号帮助', '/米游社帮助'],
          ['社区帮助', '/喵喵社区帮助']
        ]
      ],
      '私聊发送 /绝区零刷新抽卡记录 或完整官方调频历史链接。使用 /绝区零抽卡分析 查看。'
    );
  }
  if ((access || syncing) && !event.name.startsWith('private.')) {
    return hint('请私聊发送 /绝区零刷新抽卡记录 或官方调频链接，请勿在群内发送授权信息。');
  }
  const uid = await mhy.getUserMainUid(event.UserId, 'zzz');

  if (!uid) {
    return hint('请私聊发送 /绝区零绑定uid 加你的 UID，再刷新调频记录。');
  }
  const current = async () => (await mhy.getUserMainUid(event.UserId, 'zzz')) === uid;
  const open = Reflect.get(mhy, 'openZzzGacha') as Open | undefined;
  const reader = syncing && open ? await open(event.UserId, uid) : undefined;
  const region = Reflect.get(mhy, 'resolveMihoyoRegion');

  if (access && typeof region === 'function' && region(uid, 'zzz').server !== access.region) {
    return hint('链接区服与当前绝区零 UID 不一致。');
  }
  const result = await queryGacha(event.UserId, uid, 'zzz', access, undefined, { reader, local: !access && !syncing, current });

  if (!(await current())) {
    return hint('查询期间角色已切换，请重新发送。');
  }
  const data = frequencyReport(result.pools, access || syncing ? '' : text, uid, result.notice);
  const nav: Button[] = [];
  const cmd = syncing || access ? overview[1] : text.replace(/\s*第\d+页$/, '') || overview[1];

  if (data.page > 1) {
    nav.push(['上一页', cmd + ' 第' + (data.page - 1) + '页']);
  }
  if (data.page < data.pages) {
    nav.push(['下一页', cmd + ' 第' + (data.page + 1) + '页']);
  }
  if (data.pool) {
    nav.push([data.showAll ? 'S 级分析' : '所有等级', prefix + ZZZ_GACHA_TYPES[data.pool] + (data.showAll ? '分析' : '记录')]);
  }
  if (result.notice && /失败|稍后|不可用/.test(result.notice) && !access) {
    nav.unshift(['重试', syncing ? refresh[1] : text]);
  }
  const channels: Button[] = order.map(n => [ZZZ_GACHA_TYPES[n], prefix + ZZZ_GACHA_TYPES[n] + '分析']);
  const buttons = [nav, channels.slice(0, 3), channels.slice(3), [overview, record, refresh, help]];
  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    const groups = [
      ['音擎', 'wEngine'],
      ['邦布', 'buddy'],
      ['代理人', 'zzz']
    ];

    await Promise.allSettled(
      groups.map(([name, kind]) => prepare(
          data.items.filter(x => x.itemType === name),
          kind
        )
      )
    );
  }
  const lines = [
    data.notice,
    '调频记录 · UID ' + uid,
    ...data.channels.map(x => x.title + ' ' + x.count + ' 抽 · S 级 ' + x.top + ' · 已垫 ' + x.sinceLabel),
    ...data.items.map(x => x.grade + ' ' + x.name + ' ' + x.time)
  ];

  if (!data.count) {
    lines.push('暂无记录，请私聊发送 /绝区零刷新抽卡记录。');
  }
  const image = await render(ZzzGachaCard, { data }).catch(() => false);

  if (!(await current())) {
    return hint('角色已切换，请重新发送。');
  }

  return sendRows(event, image ? Promise.resolve(image) : false, buttons, lines.filter(Boolean).join('\n'));
}
export default (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });

  return replyZzzGacha(event, e.MessageText.trim());
};
