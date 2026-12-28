import { cardAvatars } from '@src/model/miao/cardData';
import UidCard, { type UidCardData, type UidExploration, type UidStats } from '@src/img/views/UidCard';
import type { MiaoEvent } from '../mw.js';
import { createEvent, Format, useMessage } from 'alemonjs';
import { getUserCookie, getUserMainUid, queryMihoyoApi } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async (e: MiaoEvent) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  const [message] = useMessage(event);
  const userId = event.UserId;
  const game = (e.miao?.game as string) ?? 'gs';

  logger.debug('[showUid] 进入', { userId, game });

  const uid = await getUserMainUid(userId, game);

  if (!uid) {
    const md = Format.createMarkdown();

    md.addText('请先绑定UID: #绑定uid XXXXXXXXX');

    const format = Format.create();

    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const hasCk = !!(await getUserCookie(userId));

  // ── 并行请求 index + character ──
  const [indexRes, charRes] = await Promise.all([queryMihoyoApi({ userId, game, api: 'index' }), queryMihoyoApi({ userId, game, api: 'character' })]);

  logger.debug('[showUid] API index', { success: indexRes.success });
  logger.debug('[showUid] API character', { success: charRes.success });

  // ── 解析 index 数据 ──
  const indexData = indexRes.data ?? {};
  const rawStats = indexData.stats ?? {};

  const stats: UidStats = {
    chestCount: game === 'sr' ? rawStats.chest_num : undefined,
    challengeProgress: game === 'sr' ? rawStats.abyss_process : undefined,
    buddies: game === 'zzz' ? rawStats.buddy_num : undefined,
    activeDay: rawStats.active_day_number ?? rawStats.active_days ?? rawStats.activeDay,
    achievement: rawStats.achievement_number ?? rawStats.achievement_num ?? rawStats.achievement_count ?? rawStats.achievement,
    wayPoint: rawStats.way_point_number ?? rawStats.wayPoint,
    avatar: rawStats.avatar_number ?? rawStats.avatar_num ?? rawStats.avatar,
    commonChest: rawStats.common_chest_number ?? rawStats.commonChest,
    exquisiteChest: rawStats.exquisite_chest_number ?? rawStats.exquisiteChest,
    preciousChest: rawStats.precious_chest_number ?? rawStats.preciousChest,
    luxuriousChest: rawStats.luxurious_chest_number ?? rawStats.luxuriousChest,
    magicChest: rawStats.magic_chest_number ?? rawStats.magicChest
  };

  const roster = cardAvatars(game, charRes.data);
  const avatars = (roster.length ? roster : cardAvatars(game, indexData)).map(a => ({ ...a, cons: a.actived_constellation_num }));

  if (!indexRes.success && !avatars.length) {
    const format = Format.create();
    const md = Format.createMarkdown();

    md.addText(indexRes.message ?? '未获取到账号数据，请检查绑定和公开设置');
    format.addMarkdown(md);
    await message.send({ format });

    return;
  }
  if (avatars.length) {
    stats.avatar = Math.max(stats.avatar ?? 0, avatars.length);
  }
  if (game === 'gs' && roster.length && roster.length === stats.avatar) {
    stats.avatar5 = roster.filter(a => a.rarity === 5).length;
    stats.goldCount = roster.reduce(
      (sum, a) => sum + (a.rarity === 5 ? 1 + a.actived_constellation_num : 0) + (a.weapon?.rarity === 5 ? Number(a.weapon.affix_level ?? 0) : 0),
      0
    );
  }

  // ── 探索度 ──
  const exploration: UidExploration[] = [];
  const rawExploration = indexData.world_explorations as Array<Record<string, unknown>> | undefined;

  if (rawExploration?.length) {
    // 探索度排序: id 小的区域排前面
    const sorted = [...rawExploration].sort((a, b) => ((a.id as number) ?? 0) - ((b.id as number) ?? 0));

    for (const area of sorted) {
      const name = area.name as string;
      const pct = Math.round(((area.exploration_percentage as number) ?? 0) / 10);

      if (name && pct >= 0) {
        exploration.push({ name, pct });
      }
    }
  }

  // ── 构建卡片数据 ──
  const cardData: UidCardData = {
    uid: indexRes.uid ?? uid,
    game,
    playerIcon: [indexData.role?.avatar_url, indexData.role?.avatar].find(v => typeof v === 'string' && /^https?:\/\//.test(v)),
    nickname: (indexData.role?.nickname as string) ?? '',
    level: (indexData.role?.level as number) ?? 0,
    isSelfCk: hasCk,
    stats,
    exploration,
    avatars
  };

  const img = await renderComponentIsHtmlToBuffer(UidCard, { data: cardData });
  const format = Format.create();

  if (typeof img === 'boolean') {
    const md = Format.createMarkdown();

    md.addText('[UID] 图片渲染失败');
    format.addMarkdown(md);
  } else {
    format.addImage(img);
  }

  void message.send({ format });
};
