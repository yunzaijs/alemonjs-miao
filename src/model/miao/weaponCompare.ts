import { stageWeapon } from './weaponStage.js';
import weapons from '@src/assets/gs/weapons.json';
import { calculateGear } from './gearChange.js';
import { getCharacterMeta } from './characters.js';
import { defaultEnemy, damage, weaponBonus } from './damage.js';
import type { ProfileAvatar } from './enka.js';
const labels: Record<string, string> = {
  atkPct: '攻击',
  hpPct: '生命',
  defPct: '防御',
  cpct: '暴击',
  cdmg: '暴伤',
  recharge: '充能',
  mastery: '精通',
  phy: '物伤'
};

export function compareWeapons(avatars: ProfileAvatar[], target: string, index = 1, requested = 1, enemy = defaultEnemy) {
  const actor = avatars.find(a => a.name === target) ?? avatars.find(a => a.abbr === target);

  if (!actor?.weapon?.stats) {
    return '请公开目标角色及武器属性，再更新面板。';
  }
  const base = damage('gs', actor, '', '', [], enemy);

  if (typeof base === 'string') {
    return base;
  }
  const skill = base.rows[index - 1];

  if (!skill) {
    return '没有该技能的伤害数据，当前可计算 ' + base.rows.length + ' 项。';
  }
  const type = getCharacterMeta(actor.id).weaponType;
  const rows: { name: string; star: number; level: number; one: number; bonus: string; five?: number; refinements?: number[]; current: boolean }[] = [];

  for (const item of weapons.filter(w => w.type === type)) {
    const candidate = stageWeapon(item, 1);

    if (!candidate) {
      continue;
    }
    const secondary = candidate.stats[1]?.value;
    const estimate = (affix: number) => {
      const result = calculateGear('gs', actor, new Map(), { ...candidate, affix }, enemy);

      if (typeof result === 'string') {
        return result;
      }

      return result.hits.find(h => h.name === skill.title)?.after;
    };
    const one = estimate(1);

    if (typeof one === 'string') {
      return one;
    }
    if (one === undefined) {
      continue;
    }
    const five = item.refinable && weaponBonus({ ...actor.weapon, name: item.name, affix: 5 }).description ? estimate(5) : undefined;

    const refinements = [one];

    if (typeof five === 'number' && five !== one) {
      for (const rank of [2, 3, 4]) {
        const value = estimate(rank);

        if (typeof value === 'number') {
          refinements.push(value);
        }
      }
      refinements.push(five);
    }

    rows.push({
      name: item.name,
      star: item.star,
      bonus: item.key ? labels[item.key] + ' ' + secondary : '—',
      level: item.level,
      one,
      refinements: refinements.length === 5 ? refinements : undefined,
      five: typeof five === 'number' ? five : undefined,
      current: item.name === actor.weapon.name
    });
  }
  if (!rows.length) {
    return '当前武器类别或技能暂无可比较的数据。';
  }
  rows.sort((a, b) => b.one - a.one || b.star - a.star);
  const size = 10,
    pages = Math.ceil(rows.length / size),
    page = Math.min(pages, Math.max(1, requested));

  return {
    level: base.level,
    name: actor.name,
    rarity: actor.rarity,
    type,
    index,
    skills: base.rows.length,
    title: skill.title,
    weapon: actor.weapon.name,
    current: skill.expected,
    page,
    pages,
    total: rows.length,
    top: rows[0].one,
    items: rows.slice((page - 1) * size, page * size)
  };
}
