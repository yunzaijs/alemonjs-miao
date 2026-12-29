import * as mhy from 'alemonjs-mhy';
import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import EquipmentUsageCard from '../../img/views/EquipmentUsageCard.js';
import { equipmentUsage } from '../../model/miao/lelaerApi.js';
import { equipmentUsageArt } from '../../model/miao/equipmentUsageArt.js';
import AtlasCard from '../../img/views/AtlasCard.js';
import CharMaterialCard from '../../img/views/CharMaterialCard.js';
import CharWikiCard from '../../img/views/CharWikiCard.js';
import { guideRequest, characterGuide } from '../../model/miao/characterGuide.js';
import { libraryReply } from './libraryReply.js';

var atlas = async (e) => {
    const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
    const request = guideRequest(e.MessageText ?? '');
    if (!request) {
        return libraryReply(event, false, [['资料帮助', '/喵喵资料帮助']], '请核对角色所属游戏，例如 /原神胡桃图鉴 或 /星铁希儿图鉴。');
    }
    const { gs, tab, name, buttons } = request;
    if (gs && tab === '配装统计') {
        const record = await equipmentUsage(name);
        if (!record) {
            return libraryReply(event, false, buttons, name + ' 暂无社区配装样本，请稍后再试。');
        }
        const data = await equipmentUsageArt(record);
        const setsFirst = e.MessageText?.includes('圣遗物使用率');
        const summary = [name + ' · 配装统计', ...data.weapons.concat(data.sets).map(row => row.name + ' ' + row.rate + '%')].join('\n');
        return libraryReply(event, renderComponentIsHtmlToBuffer(EquipmentUsageCard, { data: { ...data, setsFirst } }), buttons, summary);
    }
    if (tab === '素材') {
        buttons.splice(-1, 1, ['突破攻略', (gs ? '/原神' : '/星铁') + name + '突破']);
    }
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    const lookup = Reflect.get(mhy, 'mihoyoCharacterEntry');
    const data = await characterGuide(request, typeof prepare === 'function' ? (items, kind) => prepare(items, kind) : undefined, typeof lookup === 'function' ? (game, name) => lookup(game, name) : undefined);
    const gsDetails = gs && { ...gs, gsData: data.gsData, faceImg: data.faceImg, materialIcons: data.materialIcons };
    const section = tab === '素材' ? '培养材料' : tab === '行迹' || tab === '星魂' ? tab : undefined;
    const image = gsDetails && tab !== '图鉴'
        ? tab === '素材'
            ? renderComponentIsHtmlToBuffer(CharMaterialCard, { data: gsDetails })
            : renderComponentIsHtmlToBuffer(CharWikiCard, { data: { ...gsDetails, mode: tab === '命座' ? 'cons' : tab === '天赋' ? 'talent' : 'wiki' } })
        : renderComponentIsHtmlToBuffer(AtlasCard, { data: { ...data, section } });
    const materials = data.gsData ? Object.values(data.gsData.materials).filter(Boolean) : data.srData?.materials.map(m => m.name + ' ×' + m.num);
    const fallback = [
        name + ' · ' + tab,
        [data.element, data.weaponType ?? data.srData?.path].filter(Boolean).join(' · '),
        tab === '素材' ? materials?.join('、') : '图片暂时无法加载，请稍后重试。'
    ]
        .filter(Boolean)
        .join('\n');
    return libraryReply(event, image.catch(() => false), buttons, fallback);
};

export { atlas as default };
