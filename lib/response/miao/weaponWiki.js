import { createEvent } from 'alemonjs';
import * as mhy from 'alemonjs-mhy';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import { lookupEquipment } from '../../model/miao/equipment.js';
import WeaponWikiCard from '../../img/views/WeaponWikiCard.js';
import { libraryReply } from './libraryReply.js';

var weaponWiki = async (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    if (/(?:查看装备|装备查询)$/.test(e.MessageText?.trim() ?? '')) {
        const sr = e.MessageText?.includes('星铁');
        return libraryReply(event, false, sr
            ? [
                ['于夜色中', '/星铁于夜色中光锥图鉴'],
                ['喵喵帮助', '/喵喵帮助']
            ]
            : [
                ['魔女', '/喵喵查看装备 魔女'],
                ['护摩', '/喵喵查看装备 护摩'],
                ['喵喵帮助', '/喵喵帮助']
            ], sr ? '按光锥名称查询，例如 /星铁查看装备 于夜色中' : '请输入武器或套装名称，例如 /喵喵查看装备 魔女');
    }
    const data = await lookupEquipment(e.MessageText ?? '').catch(() => '装备目录暂时无法读取，请稍后重试。');
    const buttons = [['喵喵帮助', '/喵喵帮助']];
    if (typeof data === 'string') {
        return libraryReply(event, false, buttons, data);
    }
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    const items = [data, ...data.parts, ...(data.info?.materials ?? [])];
    if (typeof prepare === 'function') {
        await prepare(items);
    }
    else {
        items.forEach(x => {
            x.icon = '';
        });
    }
    if (data.type === '圣遗物套装' && data.tags.includes('五星')) {
        buttons.unshift(['模拟刷取', '/喵喵刷圣遗物 ' + data.name]);
    }
    const fallback = [
        data.name,
        ...data.tags,
        ...data.effects,
        ...(data.info?.stats ?? []),
        data.info?.skill,
        ...(data.info?.materials ?? []).map(x => x.name + ' ×' + x.num),
        ...data.parts.map(x => x.slot + ' · ' + x.name)
    ]
        .filter(Boolean)
        .join('\n');
    return libraryReply(event, renderComponentIsHtmlToBuffer(WeaponWikiCard, { data }).catch(() => false), buttons, fallback);
};

export { weaponWiki as default };
