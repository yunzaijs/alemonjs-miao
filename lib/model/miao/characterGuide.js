import { resolveIcon } from './materials.js';
import { trainingGroups } from './srTraining.js';
import items from '../../assets/sr/items/index.js';
import { srGuideAliases, srArtName } from './srNames.js';
import { fillSkillIcons } from './skillIcons.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { SR_FACE, getCharacterFace } from '../../assets/character/index.js';
import { GS_CHARACTERS } from './characters.js';
import { loadGsCharacter } from './gsData.js';
import { loadSrCharacter, srPathIcon, srElementIcon } from './srData.js';

const roster = Object.values(GS_CHARACTERS);
function guideRequest(text) {
    const groups = miaoRouteRules.srGuide.exec(text)?.groups ?? miaoRouteRules.charWiki.exec(text)?.groups ?? miaoRouteRules.charMaterial.exec(text)?.groups ?? miaoRouteRules.atlas.exec(text)?.groups;
    if (!groups?.character) {
        return null;
    }
    const input = Object.hasOwn(srGuideAliases, groups.character) ? srGuideAliases[groups.character] : groups.character;
    const sr = SR_FACE.has(input);
    const gs = roster.find(c => c.name === input) ?? roster.find(c => c.abbr === input);
    const game = /^.星铁/.test(text) ? 'sr' : /^.原神/.test(text) ? 'gs' : sr ? 'sr' : 'gs';
    if ((game === 'gs' && !gs) || (game === 'sr' && !sr)) {
        return null;
    }
    const name = game === 'gs' ? gs.name : input;
    const personal = game === 'sr' && (groups.progress !== undefined || ['材料缺口', '全行迹缺口'].includes(groups.section));
    const section = personal ? (groups.section === '全行迹缺口' ? '全行迹材料' : '养成材料') : (groups.section ?? '图鉴');
    let tab = section;
    if (/配装统计|武器使用率|圣遗物使用率/.test(section)) {
        tab = '配装统计';
    }
    else if (/命座|命之座|星魂/.test(section)) {
        tab = game === 'sr' ? '星魂' : '命座';
    }
    else if (game === 'sr' && section === '全行迹材料') {
        tab = section;
    }
    else if (/天赋|技能|行迹/.test(section)) {
        tab = game === 'sr' ? '行迹' : '天赋';
    }
    else if (game === 'sr' && section === '养成材料') {
        tab = '养成材料';
    }
    else if (/素材|材料/.test(section)) {
        tab = '素材';
    }
    else if (game === 'sr') {
        tab = '图鉴';
    }
    const prefix = game === 'sr' ? '/星铁' : '/原神';
    const tabs = game === 'sr' ? ['图鉴', '行迹', '星魂', '素材', '养成材料'] : ['图鉴', '资料', '天赋', '命座', '素材'];
    const buttons = tabs.filter(t => t !== tab).map(t => [t, prefix + name + t]);
    if (game === 'gs' && tab === '图鉴') {
        buttons.push(['配装统计', prefix + name + '配装统计']);
    }
    else if (game === 'sr' && tab === '养成材料') {
        buttons.push(['全行迹材料', prefix + name + '全行迹材料']);
    }
    else if (tab !== '配装统计' && tab !== '全行迹材料') {
        buttons.push(['资料帮助', '/喵喵资料帮助']);
    }
    return { game, name, tab, buttons, personal, progress: groups.progress?.trim(), gs: game === 'gs' ? gs : undefined };
}
async function characterGuide(request, prepare, lookup) {
    const { name, game, tab, gs } = request;
    const gsData = game === 'gs' ? (loadGsCharacter(name) ?? undefined) : undefined;
    const srData = game === 'sr' ? (loadSrCharacter(name) ?? undefined) : undefined;
    const portrait = { name: game === 'sr' ? srArtName(name.replace(/Pro$/, '')) : name, icon: getCharacterFace(game, name) };
    const materials = [];
    const training = game === 'sr' && (tab === '养成材料' || tab === '全行迹材料')
        ? trainingGroups(name, tab === '全行迹材料').map(series => series.map(x => ({ ...x, icon: resolveIcon(items[x.id].icon ?? '') })))
        : undefined;
    if (training) {
        materials.push(...training.flat());
    }
    if (tab === '图鉴' || tab === '素材') {
        if (gsData) {
            for (const key of new Set(Object.values(gsData.materials))) {
                if (key) {
                    materials.push({ name: key });
                }
            }
        }
        if (srData) {
            materials.push(...srData.materials);
        }
    }
    if (prepare) {
        const tasks = [];
        if (!portrait.icon) {
            tasks.push(prepare([portrait], game));
        }
        const missing = materials.filter(item => !item.icon);
        if (missing.length) {
            tasks.push(prepare(missing, game === 'gs' ? 'material' : 'railMaterial'));
        }
        if (lookup) {
            const talent = ['天赋', '行迹', '图鉴'].includes(tab) ? (gsData ? [...gsData.talents, ...gsData.passives] : (srData?.skills ?? [])) : [];
            const cons = ['命座', '星魂', '图鉴'].includes(tab) ? (gsData?.constellations ?? srData?.eidolons ?? []) : [];
            if ([...talent, ...cons].some(item => !('icon' in item) || !item.icon)) {
                tasks.push(lookup(game, portrait.name).then(id => (id ? fillSkillIcons(game, id, { talent, cons }, prepare) : undefined)));
            }
        }
        await Promise.allSettled(tasks);
    }
    const materialIcons = {};
    for (const item of materials) {
        if (item.icon) {
            materialIcons[item.name] = item.icon;
        }
    }
    return {
        name,
        game,
        gsData,
        srData,
        training,
        materialIcons,
        faceImg: portrait.icon,
        element: gs?.element ?? srData?.element,
        weaponType: gs?.weaponType,
        rarity: gs?.rarity ?? srData?.rarity,
        elementIcon: srData ? srElementIcon(srData.element) : undefined,
        pathIcon: srData ? srPathIcon(srData.path) : undefined
    };
}

export { characterGuide, guideRequest };
