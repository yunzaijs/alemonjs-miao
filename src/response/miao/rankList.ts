import { profileArt } from '@src/model/miao/profileArt';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { GS_CHARACTER_DATA } from '@src/assets/gs/character/index.js';
import { SR_CHARACTER_DATA } from '@src/assets/sr/character/index.js';
import RankListCard from '@src/img/views/RankListCard';
import GroupTopCard from '@src/img/views/GroupTopCard';
import { fetchProfile } from '@src/model/miao/enka';
import { refreshBoard, editRank, getRankList, readRankConfig } from '@src/model/miao/profileRank';
import { characterMeta, reportArt } from '@src/model/miao/report';
import type { MiaoEvent } from '../mw.js';
import { createEvent } from 'alemonjs';
import { getUserMainUid } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer as render } from '@src/model/renderCard';
import { missingUidReply, libraryReply } from './libraryReply';

export default async (e: MiaoEvent) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const guild = (e as MiaoEvent & { GuildId?: string }).GuildId;
  const help: [string, string] = ['社区帮助', '/喵喵社区帮助'];
  const reply = (text: string, buttons: [string, string][] = [help]) => libraryReply(event, false, buttons, text);

  if (!guild || e.name.startsWith('private.') || event.IsPrivate) {
    return reply('角色排名仅在群或频道内可用。');
  }
  const top = miaoRouteRules.groupTop.exec(e.MessageText);
  const groups = (top ?? miaoRouteRules.rankList.exec(e.MessageText))?.groups;

  if (!groups?.character) {
    return reply('请输入角色名，如 /胡桃排名');
  }
  const game = e.miao?.game === 'sr' ? 'sr' : 'gs';
  const name = game === 'sr' ? groups.character : (characterMeta(groups.character)?.name ?? groups.character);
  const raw = game === 'sr' ? SR_CHARACTER_DATA[name] : GS_CHARACTER_DATA[name];
  const id = Number(raw?.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return reply('尚未收录该角色的排行资料，请检查游戏和角色名称。');
  }
  const base = (game === 'sr' ? '/星铁' : '/原神') + groups.character;
  const list: [string, string] = ['评分榜', base + '排名'];
  const crit: [string, string] = ['双暴榜', base + '双暴排名'];
  const links = [list, crit, help];
  const actor = JSON.stringify([event.Platform, event.UserId]);
  const unavailable = '群排行暂不可用，请稍后重试。';
  const action = groups.action;

  if (action === '退出排名') {
    const result = await editRank(guild, actor, id).catch(() => null);

    return reply(result === 'removed' ? '已撤回本群的' + name + '评分与双暴记录。' : result === 'absent' ? '没有你提交的该角色记录。' : unavailable, links);
  }
  const cfg = await readRankConfig(guild).catch(() => null);

  if (!cfg) {
    return reply(unavailable);
  }
  if (cfg.status !== 0) {
    return reply('本群排名已关闭。', [['排行设置', '/喵喵排行设置'], help]);
  }
  if (action?.startsWith('刷新排名')) {
    if (!event.IsMaster) {
      return reply('批量刷新仅限机器人主人。');
    }
    const page = Number(action.match(/第(\d+)页/)?.[1] ?? 1);
    const r = await refreshBoard(guild, id, page, async uid => {
      const panel = await fetchProfile(uid, game);

      return panel && !panel.stale ? panel.avatars.find(a => a.id === id) : undefined;
    }).catch(() => undefined);

    if (!r) {
      return reply('请检查页码或稍后重试。');
    }
    const nav: [string, string][] = [list, crit];

    if (page < r.pages) {
      nav.push(['下页', base + '刷新排名第' + (page + 1) + '页']);
    }

    return reply(
      name + ' · 第 ' + page + '/' + r.pages + ' 页 · 自愿提交 ' + r.count + ' 人，已更新 ' + r.updated + ' 人，跳过 ' + (r.count - r.updated) + ' 人。',
      nav
    );
  }
  const submitted = action === '提交排名';
  const leave: [string, string] = ['退出排名', base + '退出排名'];

  if (submitted) {
    const uid = await getUserMainUid(event.UserId, game);

    if (!uid) {
      return missingUidReply(event, game, 'rank');
    }
    const profile = await fetchProfile(uid, game).catch(() => null);

    if (!profile) {
      return reply('展示柜查询失败，请稍后重新提交。');
    }
    const avatar = profile.avatars.find(a => a.id === id);

    if (!avatar?.artifacts?.length) {
      return reply('未获取到该角色公开装备，请检查展示柜。');
    }
    const result = await editRank(guild, actor, id, { uid, avatar }).catch(() => null);

    if (result === 'invalid') {
      return reply('展示柜数据不完整，未更新榜单。请检查角色装备、暴击率和暴击伤害。', links);
    }
    if (result === 'occupied') {
      return reply('该 UID 的角色已由另一名用户提交。');
    }
    if (result === 'closed') {
      return reply('本群排名已关闭。');
    }

    if (result !== 'saved') {
      return reply(unavailable, links);
    }
  }
  const type = /双爆|双暴/.test(groups.metric ?? '') ? 'crit' : 'mark';
  const entries = await getRankList(guild, type, id, top ? 1 : cfg.number).catch(() => null);

  if (submitted && !entries?.length) {
    return reply('已提交' + name + '的成绩。\n暂时无法读取榜单。', [list, leave]);
  }
  if (!entries) {
    return reply(unavailable);
  }
  if (top) {
    if (!entries.length) {
      return reply('暂无「' + name + '」的排名数据。\n提交后会公开 UID 和分数。\n' + base + '提交排名', links);
    }
    const uid = entries[0].uid;
    const profile = await fetchProfile(uid, game).catch(() => null);
    const avatar = profile?.avatars.find(a => a.id === id);

    if (!avatar) {
      return reply('榜首当前未公开该角色，或展示柜服务暂不可用。', links);
    }
    const [art] = await profileArt([avatar], game);

    return libraryReply(
      event,
      render(GroupTopCard, { data: { game, uid, avatar: art, rank: 1, submitted: entries[0].score, type } }),
      links,
      name + ' · 榜首 UID ' + uid + ' · 提交评分 ' + entries[0].score
    );
  }
  const [art] = await reportArt([{ name }], game);
  const data = {
    game,
    charName: name,
    charElement: game === 'sr' ? raw.element : characterMeta(name)?.element,
    faceImg: art.faceImg,
    type,
    entries,
    submitted
  };
  const buttons = [type === 'crit' ? list : crit, help];

  if (submitted) {
    buttons.push(leave);
  }
  if (!entries.length) {
    buttons.unshift(['面板', base + '面板']);
  }
  if (type === 'mark' && entries.length) {
    buttons.unshift(['榜首面板', (game === 'sr' ? '/星铁' : '/原神') + '群最强' + groups.character]);
  }

  return libraryReply(
    event,
    render(RankListCard, { data }),
    buttons,
    [
      name + (type === 'mark' ? '评分榜' : '双暴榜'),
      ...entries.map(x => x.rank + ' · UID ' + x.uid + ' · ' + x.score + (type === 'crit' ? '%' : '分')),
      submitted ? '已提交，UID 和分数已在本群公开。' : base + '提交排名 会公开 UID 和分数'
    ].join('\n')
  );
};
