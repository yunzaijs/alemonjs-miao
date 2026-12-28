import * as mhy from 'alemonjs-mhy';
import { queryMihoyoApi } from 'alemonjs-mhy';
import { libraryReply } from './libraryReply.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { cardAvatars } from '../../model/miao/cardData.js';
import AvatarCard from '../../img/views/AvatarCard.js';
import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

var randomAvatar = async (e) => {
    const poke = e.name === 'notice.create' || e.name === 'private.notice.create';
    if (poke && (e.value?.sub_type !== 'poke' || !e.BotId || String(e.value.target_id) !== String(e.BotId) || String(e.UserId) === String(e.BotId))) {
        return;
    }
    const title = poke ? '戳一戳' : miaoRouteRules.avatarWife.exec(e.MessageText ?? '')?.groups?.relation;
    if (!title) {
        return;
    }
    const event = createEvent({
        event: e,
        selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create', 'notice.create', 'private.notice.create']
    });
    const game = e.miao?.game ?? 'gs';
    const result = await queryMihoyoApi({ userId: event.UserId, game, api: 'character', body: game === 'gs' ? {} : undefined });
    const avatars = result.success ? cardAvatars(game, result.data) : [];
    const avatar = avatars[Math.floor(Math.random() * avatars.length)];
    if (!avatar && poke) {
        return;
    }
    const prefix = game === 'sr' ? '/星铁' : game === 'zzz' ? '/绝区零' : '/原神';
    const links = [
        ['社区帮助', '/喵喵社区帮助'],
        ['游戏帮助', prefix + '帮助']
    ];
    if (!avatar) {
        return libraryReply(event, false, links, result.success ? '未获取到角色数据' : result.message);
    }
    if (!poke) {
        links.unshift(['再抽一位', prefix + title]);
    }
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (typeof prepare === 'function') {
        const portrait = { icon: avatar.image };
        const face = { name: avatar.name, icon: avatar.icon };
        if (portrait.icon) {
            await prepare([portrait], 'banner').catch(() => {
                portrait.icon = '';
            });
        }
        if (!portrait.icon) {
            await prepare([face], game).catch(() => {
                face.icon = '';
            });
        }
        avatar.image = portrait.icon?.startsWith('data:image/') ? portrait.icon : '';
        avatar.icon = face.icon?.startsWith('data:image/') ? face.icon : '';
    }
    return libraryReply(event, renderComponentIsHtmlToBuffer(AvatarCard, { data: { uid: result.uid ?? '', game, title, avatar } }), links, '[' + title + '] ' + avatar.name);
};

export { randomAvatar as default };
