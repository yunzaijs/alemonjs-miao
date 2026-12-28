// 仅离线读取指定的 miao-plugin/resources 中的数值表，不加载第三方脚本。
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { format } from 'prettier';
const root = process.argv[2];
if (!root) throw Error('请提供 miao-plugin/resources 路径');
const gs = {
  胡桃: ['一段伤害 重击伤害', '血梅香伤害', '技能伤害 低血量时技能伤害'],
  甘雨: ['霜华矢命中伤害 霜华矢·霜华绽发伤害', '技能伤害', '冰棱伤害'],
  雷电将军: ['一段伤害', '技能伤害 协同攻击伤害', '梦想一刀基础伤害'],
  神里绫华: ['一段伤害 重击伤害', '技能伤害', '切割伤害 绽放伤害'],
  迪卢克: ['一段伤害', '一段伤害 二段伤害 三段伤害', '斩击伤害 持续伤害 爆裂伤害'],
  刻晴: ['一段伤害 重击伤害', '雷楔伤害 斩击伤害', '技能伤害 最后一击伤害'],
  香菱: ['一段伤害', '喷火伤害', '一段挥舞伤害 旋火轮伤害']
};
const sr = ['希儿', '丹恒', '景元', '银狼', '黑塔', '姬子', '彦卿', '青雀'];
const tables = {};
for (const game of ['gs', 'sr']) {
  for (const name of game === 'gs' ? Object.keys(gs) : sr) {
    const d = JSON.parse(await readFile(resolve(root, 'meta-' + game, 'character', name, 'data.json'), 'utf8'));
    const element = game === 'sr' ? { 量子: 'quantum', 风: 'wind', 雷: 'lightning', 冰: 'ice', 火: 'fire' }[d.elem] + '_dmg' : d.elem + 'Dmg';
    const skills = [];
    for (const [index, slot] of [...'aeq'].entries()) {
      const t = d.talent[slot];
      const rows =
        game === 'gs'
          ? gs[name][index].split(' ').map(key => [key, d.talentData[slot][key]])
          : Object.values(t.tables)
              .filter(x => x.name === '技能伤害')
              .map(x => [t.name, x.values]);
      for (const [title, rates] of rows) {
        if (!rates?.length || !rates.every(x => Number.isFinite(x) && x > 0)) throw Error(name + slot + title);
        const bonus = game === 'gs' && slot === 'a' && name !== '甘雨' ? 'phyDmg' : element;
        skills.push({ slot, title, bonus, rates: game === 'gs' ? rates : rates.map(x => Number((x * 100).toFixed(4))) });
      }
    }
    const ids = game === 'gs' ? [...'aeq'].map(k => Number(Object.keys(d.talentId).find(id => d.talentId[id] === k))) : [];
    if (ids.some(x => !x) || !skills.length || element.includes('undefined')) throw Error(name);
    const stateRates =
      name === '胡桃' ? d.talentData.e['攻击力提高'] : name === '希儿' ? d.talent.t.tables['1'].values.map(x => Number((x * 100).toFixed(4))) : undefined;
    tables[d.id] = { ids, skills, stateRates };
  }
}
const code =
  "// 由 scripts/sync-damage.mjs 生成，倍率单位为百分比。\nimport type { SkillTable } from './damage';\nexport const tables:Record<number,SkillTable>=" +
  JSON.stringify(tables);
await writeFile(
  new URL('../src/model/miao/damageTables.ts', import.meta.url),
  await format(code, { parser: 'typescript', printWidth: 150, singleQuote: true })
);
console.log(
  Object.keys(tables).length,
  'characters',
  Object.values(tables).reduce((n, t) => n + t.skills.length, 0),
  'skills'
);
