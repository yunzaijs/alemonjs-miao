import { equipmentNames } from './equipmentAlias.js';
import type { Alias } from './roleAlias.js';
import { gearSpec } from './gearSpec.js';
import weapons from '@src/assets/gs/weapons.json';
import stages from '@src/assets/gs/weaponStages.json';
import { getCharacterMeta } from './characters.js';
import type { ProfileAvatar } from './enka.js';
const props: Record<string, string> = {
  atkPct: 'ATTACK_PERCENT',
  hpPct: 'HP_PERCENT',
  defPct: 'DEFENSE_PERCENT',
  cpct: 'CRITICAL',
  cdmg: 'CRITICAL_HURT',
  recharge: 'CHARGE_EFFICIENCY',
  mastery: 'ELEMENT_MASTERY',
  phy: 'PHYSICAL_ADD_HURT'
};

const curves: Record<number, Record<string, number[]>> = stages;

export function stageWeapon(item: (typeof weapons)[number], affix: number, stage = String(item.level)) {
  const values = curves[item.id]?.[stage];

  if (!values) {
    return;
  }
  const [atk, bonus] = values;
  const stats = [{ key: 'FIGHT_PROP_BASE_ATTACK', name: '基础攻击力', value: String(Math.round(atk)) }];

  if (item.key) {
    stats.push({
      key: 'FIGHT_PROP_' + props[item.key],
      name: item.key,
      value: item.key === 'mastery' ? String(Math.round(bonus)) : (Math.round(bonus * 10) / 10).toFixed(1) + '%'
    });
  }

  return { name: item.name, level: parseInt(stage, 10), ascended: stage.endsWith('+'), rarity: item.star, affix, stats, icon: '' };
}
export function parseWeapon(token: string, actor: ProfileAvatar, custom: Alias[] = []) {
  const spec = gearSpec(token, false);

  if (typeof spec === 'string') {
    return spec;
  }
  const { rank, text, stage } = spec;
  const current = text === '武器' && (rank || stage);
  const hits = equipmentNames('gs', current ? (actor.weapon?.name ?? '') : text, actor.name, custom);

  if (hits.length > 1) {
    return '该简称对应多件装备，请使用全名 ' + hits.join('、');
  }
  if (!hits.length && text.endsWith('专武')) {
    return '没有找到对应专武，请使用装备全名。';
  }
  const item = weapons.find(w => w.name === hits[0]);

  if (!item) {
    return hits.length ? '武器暂无可用的等级属性数据。' : rank || stage ? '未找到武器，请使用图鉴全名。' : undefined;
  }
  if (getCharacterMeta(actor.id).weaponType !== item.type) {
    return '武器类型不一致，无法替换。';
  }
  const affix = rank || (current ? (actor.weapon?.affix ?? 1) : 1);

  if (affix > 1 && !item.refinable) {
    return item.name + ' 不支持精炼。';
  }
  if (current && !stage && actor.weapon) {
    return { ...actor.weapon, affix };
  }

  return (
    stageWeapon(item, affix, stage || String(item.level)) ??
    item.name +
      ' 暂支持以下等级（+ 表示已突破） ' +
      Object.keys(curves[item.id])
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
        .join('、')
  );
}
