import { miaoRouteRules } from '../../constants/mihoyo.js';
import { cardAvatars } from '../../model/miao/cardData.js';
import AvatarCard from '../../img/views/AvatarCard.js';
import { createEvent, useMessage, Format } from 'alemonjs';
import { queryMihoyoApi } from 'alemonjs-mhy';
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
    const [message] = useMessage(event);
    const game = e.miao?.game ?? 'gs';
    const result = await queryMihoyoApi({ userId: event.UserId, game, api: 'character', body: game === 'gs' ? {} : undefined });
    const avatars = result.success ? cardAvatars(game, result.data) : [];
    const avatar = avatars[Math.floor(Math.random() * avatars.length)];
    const format = Format.create();
    if (!avatar) {
        if (poke) {
            return;
        }
        format.addText(result.success ? '未获取到角色数据' : result.message);
    }
    else {
        const img = await renderComponentIsHtmlToBuffer(AvatarCard, { data: { uid: result.uid ?? '', game, title, avatar } }).catch(() => false);
        if (Buffer.isBuffer(img) && img.length) {
            format.addImage(img);
        }
        else {
            format.addText('[' + title + '] ' + avatar.name);
        }
    }
    await message.send({ format });
};

export { randomAvatar as default };
