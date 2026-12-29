import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
import { rawSrCharacter } from './srData';

const damageKeys = new Map([
  ['物理', 'physical_dmg'],
  ['冰', 'ice_dmg'],
  ['雷', 'lightning_dmg'],
  ['火', 'fire_dmg'],
  ['风', 'wind_dmg'],
  ['量子', 'quantum_dmg'],
  ['虚数', 'imaginary_dmg']
]);

// 战技只需要师父的属性与命途。伤害使用三月七自己的攻击力和对应属性增伤。
export function marchMaster(actor: ProfileAvatar, table: SkillTable, name: string, follow: boolean) {
  const master = rawSrCharacter(name);
  const element = master?.element;
  const path = master?.path;
  const bonus = damageKeys.get(element);

  if (!path || !bonus || /^三月七|^仙舟三月七/.test(name)) {
    return '请选择三月七以外的星铁角色作为师父。';
  }
  const lv = actor.talent?.e ?? 0;
  const rates = table.masterRates;
  const speed = table.masterSpeed?.[lv - 1];

  if (!Number.isInteger(lv) || !rates?.[lv - 1] || !speed) {
    return '缺少有效的三月七战技等级，请更新面板。';
  }
  const notes = ['师父 · ' + name + '（' + element + ' · ' + path + '）速度提高 ' + speed + '%。'];
  const skills: SkillTable['skills'] = [];

  if (['同谐', '虚无', '存护', '丰饶'].includes(path)) {
    notes.push('普攻、强化普攻每段和已解锁的二魂追击削韧值提高 100%，不折算为直伤。');
  } else if (['智识', '毁灭', '巡猎', '记忆', '欢愉'].includes(path)) {
    notes.push('每次附伤按三月七攻击力 ' + rates[lv - 1] + '% 计算。单列师父属性附伤，不计入原技能行，不吃追击、战技或六魂专属加成。');
    const attack = table.skills.find(s => s.slot === 'a' && !s.huntHits);
    const basic = !!attack?.rates[(actor.talent?.a ?? 0) - 1];

    if (basic || follow) {
      skills.push({
        slot: 'e',
        title: element + '附伤 · ' + (follow ? (basic ? '普攻或追击单次' : '追击单次') : '普攻单次'),
        additional: true,
        masterHit: true,
        bonus,
        rates
      });
    }
    if (basic && table.huntBoost?.[(actor.passiveLevel ?? 0) - 1]) {
      for (const hit of table.skills) {
        if (!hit.huntHits || !hit.rates[(actor.talent?.a ?? 0) - 1]) {
          continue;
        }
        if (hit.afterUlt && !table.skills.find(s => s.slot === 'q')?.rates[(actor.talent?.q ?? 0) - 1]) {
          continue;
        }
        skills.push({ slot: 'e', title: element + '附伤 · ' + hit.title, additional: true, masterHit: true, bonus, rates, huntHits: hit.huntHits });
      }
    }
    if (!skills.length) {
      return '缺少可触发师父附伤的普攻等级，请更新面板。';
    }
  } else {
    return '暂未核实该师父命途的战技效果，请更换师父。';
  }

  return { skills, notes };
}
