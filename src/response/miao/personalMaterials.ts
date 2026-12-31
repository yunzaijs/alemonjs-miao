import { talentReport } from '@src/model/miao/talents';
import TalentReport from '@src/img/views/TalentReport';
import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { createEvent, type EventsEnum } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { personalMaterials, type Schedule } from '@src/model/miao/personalMaterials';
import { cardAvatars } from '@src/model/miao/cardData';
import PersonalMaterials from '@src/img/views/PersonalMaterials';
import { libraryReply, sendRows } from './libraryReply';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const text = e.MessageText ?? '';
  const day = text.includes('明日') ? '明日' : '今日';
  const schedule = Reflect.get(mhy, 'genshinMaterialSchedule');
  const own = text.includes('本人面板');
  const fail = (s: string) => libraryReply(event, false, [own ? ['面板帮助', '/喵喵面板帮助'] : ['日程', '/原神' + day + '素材'], ['账号', '/米游社帮助']], s);

  const update = text.includes('更新本人面板');

  if (own && !event.name.startsWith('private.')) {
    return fail('本人面板仅限私聊查看。\n请私聊机器人发送\n' + (update ? '/喵喵更新本人面板' : '/喵喵本人面板'));
  }
  if (!own && typeof schedule !== 'function') {
    return fail('请更新米哈游插件以读取秘境日程。');
  }
  const userId = event.UserId;
  const uid = await mhy.getUserMainUid(userId, 'gs');

  if (!uid) {
    return fail('请先私聊机器人扫码登录并绑定原神角色。');
  }
  const refresh = Reflect.get(mhy, 'refreshOwnCharacters');

  if (own && typeof refresh !== 'function') {
    return fail('请先更新米哈游插件。');
  }
  const fresh = own ? await refresh(userId, '', update) : undefined;

  if (own && !fresh?.list) {
    return fail(fresh?.message ?? '未取得本人面板。');
  }
  const reply = fresh ? { success: true, uid: fresh.uid, data: fresh.roster } : await mhy.queryMihoyoApi({ userId, game: 'gs', api: 'character', body: {} });

  if (!reply.success) {
    return fail(reply.message ?? '角色列表暂不可用。');
  }
  const roster = cardAvatars('gs', reply.data);

  if (!roster.length) {
    return fail('暂未获取到角色，请检查登录状态。');
  }
  if (own || text.includes('天赋分布')) {
    const filtered = /今日|明日/.test(text);
    const base = own ? '/喵喵本人面板' : '/喵喵' + (filtered ? day : '') + '天赋分布';
    const characterIds = roster.map(a => a.id).filter(id => Number.isSafeInteger(id) && id > 0);

    if (!characterIds.length || (reply.uid && reply.uid !== uid)) {
      return fail('无法确认角色列表，请刷新后重试。');
    }
    const detail = fresh
      ? { success: true, uid: fresh.uid, fetchedAt: fresh.at, data: { list: fresh.list } }
      : await mhy.queryMihoyoApi({ userId, game: 'gs', api: 'characterDetail', body: { character_ids: characterIds } });

    if (!detail.success) {
      return fail(detail.message ?? '暂时无法获取天赋数据。');
    }
    const list = detail.data?.list;
    const data = talentReport(roster, Array.isArray(list) ? list : [], filtered ? schedule(day) : undefined, Number(text.match(/第(\d+)页/)?.[1] ?? 1));
    const prepare = getArtworkLoader(mhy, '个人秘境');

    if (prepare) {
      await prepare(
        data.items.filter(a => !a.icon?.startsWith('data:')),
        'gs'
      ).catch(() => undefined);
    }
    const nav: [string, string][] = [];

    if (data.page > 1) {
      nav.push(['上一页', base + ' 第' + (data.page - 1) + '页']);
    }
    if (data.page < data.pages) {
      nav.push(['下一页', base + ' 第' + (data.page + 1) + '页']);
    }
    const at =
      'fetchedAt' in detail && typeof detail.fetchedAt === 'number' ? new Date(detail.fetchedAt + 28800000).toISOString().slice(5, 16).replace('T', ' ') : '';
    const image = await renderComponentIsHtmlToBuffer(TalentReport, { data: { ...data, own, at, day: filtered ? day : '' } }).catch(() => false);

    if ((detail.uid && detail.uid !== uid) || (await mhy.getUserMainUid(userId, 'gs')) !== uid) {
      return fail('当前角色已切换，请重新查询。');
    }

    return sendRows(
      event,
      image ? Promise.resolve(image) : false,
      [
        own
          ? [
              ['刷新', '/喵喵更新本人面板'],
              ['天赋', '/喵喵天赋分布']
            ]
          : [
              ['全部', '/喵喵天赋分布'],
              ['今日', '/喵喵今日天赋分布'],
              ['明日', '/喵喵明日天赋分布']
            ],
        nav
      ],
      data.items.map(a => a.name + ' ' + a.levels.map(n => n ?? '—').join('/')).join('\n') || '未匹配到对应角色。'
    );
  }
  const data = personalMaterials(schedule(day) as Schedule, roster, Number(text.match(/第(\d+)页/)?.[1] ?? 1));
  const prepare = getArtworkLoader(mhy, '个人秘境');

  if (typeof prepare === 'function') {
    await Promise.allSettled([
      prepare(data.groups, 'material'),
      prepare(
        data.groups.flatMap(g => g.members).filter(a => !a.icon?.startsWith('data:')),
        'gs'
      )
    ]);
  }
  const buttons: [string, string][] = [
    ['今日', '/喵喵我的今日素材'],
    ['明日', '/喵喵我的明日素材'],
    ['日程', '/原神' + day + '素材']
  ];
  const nav: [string, string][] = [];
  const cmd = '/喵喵我的' + day + '素材 第';

  if (data.page > 1) {
    nav.push(['上一页', cmd + (data.page - 1) + '页']);
  }
  if (data.page < data.pages) {
    nav.push(['下一页', cmd + (data.page + 1) + '页']);
  }
  const image = await renderComponentIsHtmlToBuffer(PersonalMaterials, { data: { ...data, day } }).catch(() => false);

  if ((reply.uid && reply.uid !== uid) || (await mhy.getUserMainUid(userId, 'gs')) !== uid) {
    return fail('当前角色已切换，请重新查询。');
  }

  return sendRows(
    event,
    image ? Promise.resolve(image) : false,
    [buttons, nav],
    data.groups.map(g => g.domain + ' · ' + g.name + '\n' + g.members.map(a => a.name).join('、')).join('\n') || '暂无匹配的秘境。'
  );
};
