import { cardAvatars } from '../../model/miao/cardData.js';
import UidCard from '../../img/views/UidCard.js';
import { createEvent, useMessage, Format } from 'alemonjs';
import { getUserMainUid, getUserCookie, queryMihoyoApi } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

var showUid = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const [message] = useMessage(event);
    const userId = event.UserId;
    const game = e.miao?.game ?? 'gs';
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
    const [indexRes, charRes] = await Promise.all([queryMihoyoApi({ userId, game, api: 'index' }), queryMihoyoApi({ userId, game, api: 'character' })]);
    logger.debug('[showUid] API index', { success: indexRes.success });
    logger.debug('[showUid] API character', { success: charRes.success });
    const indexData = indexRes.data ?? {};
    const rawStats = indexData.stats ?? {};
    const stats = {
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
        stats.goldCount = roster.reduce((sum, a) => sum + (a.rarity === 5 ? 1 + a.actived_constellation_num : 0) + (a.weapon?.rarity === 5 ? Number(a.weapon.affix_level ?? 0) : 0), 0);
    }
    const exploration = [];
    const rawExploration = indexData.world_explorations;
    if (rawExploration?.length) {
        const sorted = [...rawExploration].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
        for (const area of sorted) {
            const name = area.name;
            const pct = Math.round((area.exploration_percentage ?? 0) / 10);
            if (name && pct >= 0) {
                exploration.push({ name, pct });
            }
        }
    }
    const cardData = {
        uid: indexRes.uid ?? uid,
        game,
        playerIcon: [indexData.role?.avatar_url, indexData.role?.avatar].find(v => typeof v === 'string' && /^https?:\/\//.test(v)),
        nickname: indexData.role?.nickname ?? '',
        level: indexData.role?.level ?? 0,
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
    }
    else {
        format.addImage(img);
    }
    void message.send({ format });
};

export { showUid as default };
