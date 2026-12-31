import { getArtworkLoader } from '@src/model/miao/artwork.js';
import { artwork } from '@src/model/miao/materials.js';
import * as mhy from 'alemonjs-mhy';
import { libraryReply } from './libraryReply';
import { miaoRouteRules } from '@src/constants/mihoyo';
import { cardAvatars } from '@src/model/miao/cardData';
import AvatarCard from '@src/img/views/AvatarCard';
import { createEvent } from 'alemonjs';
import { queryMihoyoApi } from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import type { MiaoEvent } from '../mw.js';

export default async (e: MiaoEvent, next: () => void) => {
  const poke = e.name === 'notice.create' || e.name === 'private.notice.create';

  if (poke && (e.value?.sub_type !== 'poke' || !e.BotId || String(e.value.target_id) !== String(e.BotId) || String(e.UserId) === String(e.BotId))) {
    return next();
  }
  const choice = Reflect.get(mhy, 'pokeChoice');

  if (poke && typeof choice === 'function' && (await choice(e.UserId)) !== '随机角色') {
    return next();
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
  const links: [string, string][] = [
    ['社区帮助', '/喵喵社区帮助'],
    ['游戏帮助', prefix + '帮助']
  ];

  if (!avatar) {
    return libraryReply(event, false, links, result.success ? '未获取到角色数据' : result.message);
  }
  if (!poke) {
    links.unshift(['再抽一位', prefix + title]);
  }

  const prepare = getArtworkLoader(mhy);

  if (typeof prepare === 'function') {
    const portrait = { icon: artwork(game, 'art', avatar.name) ?? avatar.image };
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

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(AvatarCard, { data: { uid: result.uid ?? '', game, title, avatar } }),
    links,
    '[' + title + '] ' + avatar.name
  );
};
