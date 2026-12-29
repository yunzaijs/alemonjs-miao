import { createEvent } from 'alemonjs';
import { scopeKey, customAliases, resolveAliasQuery } from '../../model/miao/roleAlias.js';
import { roleHandlers } from './roleHandlers.js';
import { libraryReply } from './libraryReply.js';

const targets = {
    materialGuide: 'communityGuide',
    updateMaterial: 'communityGuide',
    voice: 'voice',
    gsRoleGuide: 'communityGuide',
    signature: 'equipmentAlias',
    roleSample: 'roleSample',
    srDragon: 'profileDetail',
    srShield: 'profileDetail',
    srMatrix: 'profileDetail',
    srSupport: 'profileDetail',
    srHealing: 'profileDetail',
    srWeaponDetail: 'profileDetail',
    weaponCompare: 'profileDetail',
    gearChange: 'profileDetail',
    profileDetail: 'profileDetail',
    rankList: 'rankList',
    groupTop: 'rankList',
    srGuide: 'atlas',
    growth: 'growth',
    srPromotion: 'growth',
    charWiki: 'atlas',
    charMaterial: 'atlas',
    atlas: 'atlas',
    banner: 'banner'
};
var aliasQuery = async (e, next) => {
    const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
    const text = e.MessageText.trim();
    if (/^.(?:绝区零|米游社|米哈游|崩坏|zzz|崩三)/i.test(text)) {
        return next();
    }
    const scope = scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? '');
    const custom = await customAliases(scope).catch(() => []);
    const hits = resolveAliasQuery(text, custom);
    if (!hits.length) {
        return next();
    }
    if (hits.length > 1) {
        return libraryReply(event, false, [['别名帮助', '/喵喵别名帮助']], '该别名同时匹配原神和星铁，请在别名前指定游戏。');
    }
    const hit = hits[0];
    const handle = (await roleHandlers[targets[hit.route]]()).default;
    return handle({ ...e, MessageText: hit.text, miao: { game: hit.game } });
};

export { aliasQuery as default };
