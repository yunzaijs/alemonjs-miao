import { miaoRouteRules } from '../../constants/mihoyo.js';
import { SR_FACE, GS_FACE, getCharacterFace } from '../../assets/character/index.js';
import AtlasCard from '../../img/views/AtlasCard.js';
import { GS_CHARACTERS } from '../../model/miao/characters.js';
import { loadGsCharacter } from '../../model/miao/gsData.js';
import { loadSrCharacter, srPathIcon, srElementIcon, srStarIcon } from '../../model/miao/srData.js';
import { createEvent, useMessage, Format } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

function detectGame(name) {
    if (GS_FACE.has(name)) {
        return 'gs';
    }
    if (SR_FACE.has(name)) {
        return 'sr';
    }
    return null;
}
function findGsCharMeta(name) {
    for (const [, meta] of Object.entries(GS_CHARACTERS)) {
        if (meta.name === name || meta.abbr === name) {
            return meta;
        }
    }
    return null;
}
var atlas = async (e, next) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const [message] = useMessage(event);
    const text = e.MessageText;
    const sr = miaoRouteRules.srGuide.exec(text)?.groups;
    const input = sr?.character ?? miaoRouteRules.atlas.exec(text)?.groups?.character;
    const name = input && (findGsCharMeta(input)?.name ?? input);
    const section = sr?.section ?? '图鉴';
    if (!name) {
        next();
        return;
    }
    const game = sr || /^.星铁/.test(text) ? (SR_FACE.has(name) ? 'sr' : null) : /^.原神/.test(text) ? (GS_FACE.has(name) ? 'gs' : null) : detectGame(name);
    if (!game) {
        if (sr) {
            const format = Format.create();
            const md = Format.createMarkdown();
            md.addText('星铁图鉴暂未收录「' + name + '」');
            format.addMarkdown(md);
            await message.send({ format });
            return;
        }
        next();
        return;
    }
    const gameLabel = game === 'sr' ? '星穹铁道' : '原神';
    const faceImg = getCharacterFace(game, name);
    const gsMeta = game === 'gs' ? findGsCharMeta(name) : null;
    const gsData = game === 'gs' ? loadGsCharacter(name) : null;
    const srData = game === 'sr' ? loadSrCharacter(name) : null;
    logger.debug('[atlas] 图鉴查询', { name, game });
    const cardData = {
        name,
        game,
        gameLabel,
        section: /命|星魂/.test(section) ? '星魂' : /技能|天赋|行迹/.test(section) ? '行迹' : /材料|素材/.test(section) ? '培养材料' : undefined,
        element: gsMeta?.element ?? srData?.element,
        rarity: gsMeta?.rarity ?? srData?.rarity,
        weaponType: gsMeta?.weaponType,
        faceImg,
        gsData: gsData ?? undefined,
        srData: srData ?? undefined,
        elementIcon: srData ? srElementIcon(srData.element) : undefined,
        pathIcon: srData ? srPathIcon(srData.path) : undefined,
        starIcon: srData ? srStarIcon() : undefined
    };
    const img = await renderComponentIsHtmlToBuffer(AtlasCard, { data: cardData });
    const format = Format.create();
    if (typeof img === 'boolean') {
        const md = Format.createMarkdown();
        md.addText(`[${gameLabel}图鉴] 图片渲染失败`);
        format.addMarkdown(md);
    }
    else {
        format.addImage(img);
    }
    void message.send({ format });
};

export { atlas as default };
