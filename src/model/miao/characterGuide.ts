import { artwork, resolveIcon } from './materials.js';
import { trainingGroups } from './srTraining.js';
import items from '@src/assets/sr/items/index.js';
import { srArtName, srGuideAliases } from './srNames';
import { fillSkillIcons } from './skillIcons.js';
import { miaoRouteRules as rules } from '@src/constants/mihoyo';
import { getCharacterFace, SR_FACE } from '@src/assets/character/index.js';
import { GS_CHARACTERS } from './characters.js';
import { loadGsCharacter } from './gsData.js';
import { loadSrCharacter, srElementIcon, srPathIcon } from './srData.js';

const roster = Object.values(GS_CHARACTERS);

type Icon = { name: string; icon?: string };
type Prepare = (items: Icon[], kind?: 'gs' | 'sr' | 'material' | 'srMaterial') => Promise<void>;

export function guideRequest(text: string) {
  const groups =
    rules.srGuide.exec(text)?.groups ?? rules.charWiki.exec(text)?.groups ?? rules.charMaterial.exec(text)?.groups ?? rules.atlas.exec(text)?.groups;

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
  const name = game === 'gs' ? gs!.name : input;
  const personal = game === 'sr' && (groups.progress !== undefined || ['材料缺口', '全行迹缺口'].includes(groups.section));
  const section = personal ? (groups.section === '全行迹缺口' ? '全行迹材料' : '养成材料') : (groups.section ?? '图鉴');
  let tab = section;

  if (/配装统计|武器使用率|圣遗物使用率/.test(section)) {
    tab = '配装统计';
  } else if (/命座|命之座|星魂/.test(section)) {
    tab = game === 'sr' ? '星魂' : '命座';
  } else if (game === 'sr' && section === '全行迹材料') {
    tab = section;
  } else if (/天赋|技能|行迹/.test(section)) {
    tab = game === 'sr' ? '行迹' : '天赋';
  } else if (game === 'sr' && section === '养成材料') {
    tab = '养成材料';
  } else if (/素材|材料/.test(section)) {
    tab = '素材';
  } else if (game === 'sr') {
    tab = '图鉴';
  }
  const prefix = game === 'sr' ? '/星铁' : '/原神';
  const tabs = game === 'sr' ? ['图鉴', '行迹', '星魂', '素材', '养成材料'] : ['图鉴', '资料', '天赋', '命座', '素材'];
  const buttons: [string, string][] = tabs.filter(t => t !== tab).map(t => [t, prefix + name + t]);

  if (game === 'gs' && tab === '图鉴') {
    buttons.push(['配装统计', prefix + name + '配装统计']);
  } else if (game === 'sr' && tab === '养成材料') {
    buttons.push(['全行迹材料', prefix + name + '全行迹材料']);
  } else if (tab !== '配装统计' && tab !== '全行迹材料') {
    buttons.push(['资料帮助', '/喵喵资料帮助']);
  }

  return { game, name, tab, buttons, personal, progress: groups.progress?.trim(), gs: game === 'gs' ? gs : undefined } as const;
}

export async function characterGuide(
  request: NonNullable<ReturnType<typeof guideRequest>>,
  prepare?: Prepare,
  lookup?: (game: 'gs' | 'sr', name: string) => Promise<number | undefined>
) {
  const { name, game, tab, gs } = request;
  const gsData = game === 'gs' ? (loadGsCharacter(name) ?? undefined) : undefined;
  const srData = game === 'sr' ? (loadSrCharacter(name) ?? undefined) : undefined;
  const portrait: Icon = { name: game === 'sr' ? srArtName(name.replace(/Pro$/, '')) : name, icon: getCharacterFace(game, name) };
  const materials: Icon[] = [];
  const training =
    game === 'sr' && (tab === '养成材料' || tab === '全行迹材料')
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
  const talent: Icon[] = ['天赋', '行迹', '图鉴'].includes(tab) ? (gsData ? [...gsData.talents, ...gsData.passives] : (srData?.skills ?? [])) : [];
  const cons: Icon[] = ['命座', '星魂', '图鉴'].includes(tab) ? (gsData?.constellations ?? srData?.eidolons ?? []) : [];

  for (const [kind, group] of [
    ['item', materials],
    ['talent', talent],
    ['cons', cons]
  ] as const) {
    for (const x of group) {
      if (x.icon) {
        continue;
      }
      x.icon = (kind === 'item' ? artwork(game, kind, x.name) : artwork(game, kind, name, x.name)) ?? '';
    }
  }
  if (prepare) {
    const tasks: Promise<void>[] = [];

    if (!portrait.icon) {
      tasks.push(prepare([portrait], game));
    }
    const missing = materials.filter(item => !item.icon);

    if (missing.length) {
      tasks.push(prepare(missing, game === 'gs' ? 'material' : 'srMaterial'));
    }
    if (lookup && [...talent, ...cons].some(item => !item.icon)) {
      tasks.push(lookup(game, portrait.name).then(id => (id ? fillSkillIcons(game, id, { talent, cons }, prepare) : undefined)));
    }
    await Promise.allSettled(tasks);
  }
  const materialIcons: Record<string, string> = {};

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
