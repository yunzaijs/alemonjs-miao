// Parse the reference data and static declarations without loading plugin code.
import ts from 'typescript';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = join(process.argv[2], 'resources/meta-sr/weapon');
const folders = p =>
  readdirSync(p, { withFileTypes: true })
    .filter(f => f.isDirectory())
    .map(f => f.name);
// Only modifiers affecting the single-target skills in damageTables. Numbers index skill.tables.
const scenarios = {
  乐圮: ['目标当前生命高于 50%', { bonus: 1 }],
  俱殁: ['自身当前生命低于 80%', { crit: 1 }],
  在蓝天下: ['消灭敌方目标后，暴击增益生效', { crit: 2 }],
  天倾: ['仅普攻和战技直接伤害', { basic: 1, skill: 1 }],
  无可取代的东西: ['击杀或受击后至自身下回合结束', { bonus: 3 }],
  '汪！散步时间！': ['目标处于灼烧或裂伤状态', { bonus: 2 }],
  记一位星神的陨落: ['攻击叠满 4 层，击破弱点后增伤生效', { atk: [1, 4], bonus: 2 }],
  鼹鼠党欢迎你: ['各可造成直接伤害的普攻、战技或终结技均已使用', { atk: 1 }],
  到不了的彼岸: ['受击或消耗生命后的下一次攻击', { bonus: 3 }],
  比阳光更明亮的: ['普攻后龙吟叠满 2 层', { atk: [2, 2] }],
  此身为剑: ['月蚀满 3 层，逐项模拟下一次攻击', { bonus: [2, 3], allIgnore: 3 }],
  在火的远处: ['单次受击损失或消耗生命超过上限 25%，增伤生效', { bonus: 1 }],
  铭记于心的约定: ['释放终结技后暴击率增益生效', { crit: 2 }],
  落日时起舞: ['火舞满 2 层，仅追加攻击生效', { follow: [2, 2] }],
  '忍事录•音律狩猎': ['损失或回复生命值后暴伤增益生效', { cd: 2 }],
  黎明恰如此燃烧: ['终结技后持有烈阳', { allIgnore: 2, bonus: 3 }],
  两个人的演唱会: ['场上 4 名角色均持有护盾', { bonus: [2, 4] }],
  她已闭上双眼: ['自身生命降低后，团队增伤生效', { bonus: 3 }],
  愿旅途永远坦然: ['自身持有护盾', { bonus: 2 }],
  纵然山河万程: ['终结技后卫戍生效，不计召唤物额外增伤', { bonus: 4 }],
  直到明天的明天: ['自身当前生命不低于 50%', { bonus: 2 }],
  于夜色中: ['每超过 100 速度 10 点叠一层，最多 6 层', { basic: 2, skill: 2, ultCrit: 3 }],
  唯有沉默: ['场上至多 2 个敌人', { crit: 2 }],
  论剑: ['同一目标已叠满 5 层', { bonus: [1, 5] }],
  星海巡航: ['目标生命 ≤ 50%，击杀后攻击增益生效', { crit: 2, atk: 3 }],
  离弦: ['击杀后的攻击增益生效', { atk: 1 }],
  如泥酣眠: ['普攻或战技未暴击后的增益生效', { crit: 2 }],
  春水初生: ['入战增益未因受击失效', { bonus: 2 }],
  锋镝: ['战斗开始时的增益生效', { crit: 1 }],
  '点个关注吧！': ['当前能量已满', { basic: [1, 1, 2], skill: [1, 1, 2] }],
  纯粹思维的洗礼: ['目标有 3 个负面效果，论辩生效', { cd: [2, 3], bonus: 3, followIgnore: 4 }],
  最后的赢家: ['本回合好运已叠满 4 层', { cd: [2, 4] }],
  智库: ['终结技增伤', { ult: 1 }],
  拂晓之前: ['施放战技或终结技后，下一次追击消耗梦身', { skill: 2, ult: 2, follow: 3 }],
  '「我」的诞生': ['目标生命值不高于 50%，两段追击增伤均生效', { follow: [1, 1, 2] }],
  偏偏希望无价: ['开战或普攻后 2 回合内，终结技与追击无视部分防御', { follow: 2, ignore: 3 }],
  别让世界静下来: ['只计终结技增伤', { ult: 2 }],
  天才们的休憩: ['击杀后的暴伤增益生效', { cd: 2 }],
  早餐的仪式感: ['增伤及 3 层击杀增益', { bonus: 1, atk: [2, 3] }],
  银河铁道之夜: ['场上 3 个敌人，击破后增伤生效', { atk: [1, 3], bonus: 2 }],
  睿见: ['施放终结技后的攻击增益生效', { atk: 1 }],
  猎物的视线: ['持续伤害增益生效', { dot: 2 }],
  孤独的疗愈: ['施放终结技后的 2 回合内', { dot: 2 }],
  延长记号: ['目标处于触电或风化状态', { bonus: 2 }],
  渊环: ['目标处于减速状态', { bonus: 1 }],
  晚安与睡颜: ['目标有 3 个负面效果', { bonus: [1, 3] }],
  雨一直下: ['目标有至少 3 个负面效果且已持有以太编码', { crit: 2, vulnerable: 3 }],
  齐颂: ['进入战斗，同类效果只计一次', { atk: 1 }],
  镂月裁云之意: ['本回合随机获得攻击增益', { atk: 1 }]
};
const battle = {};
const rows = [];
for (const path of folders(root)) {
  const dir = join(root, path);
  const source = ts.createSourceFile('calc.js', readFileSync(join(dir, 'calc.js'), 'utf8'), ts.ScriptTarget.Latest);
  const entries = new Map();
  function visit(n) {
    if (ts.isPropertyAssignment(n) && ts.isArrayLiteralExpression(n.initializer)) {
      const effects = [];
      for (const item of n.initializer.elements) {
        if (ts.isCallExpression(item) && item.expression.getText(source) === 'staticIdx') {
          effects.push(item.arguments.map(a => a.text));
        }
      }
      entries.set(n.name.text, effects);
    }
    ts.forEachChild(n, visit);
  }
  visit(source);
  const triplet = o => ['hp', 'atk', 'def'].map(key => Number(o[key].toFixed(6)));
  for (const folder of folders(dir)) {
    const w = JSON.parse(readFileSync(join(dir, folder, 'data.json'), 'utf8'));
    const attrs = Object.values(w.attr).map(a => triplet(a.attrs));
    const growth = triplet(w.growAttr);
    if (attrs.length !== 7 || triplet(w.baseAttr).some((v, i) => Math.abs(v - attrs[6][i] - growth[i] * 79) > 1e-4)) {
      if (w.name !== '欢迎来到银河城') throw Error(w.name);
      console.warn('Skipped conflicting base stats:', w.name);
      continue;
    }
    const effects = {};
    for (const [index, key] of entries.get(w.name) ?? []) {
      const table = w.skill.tables[index];
      if (table?.length !== 5 || !table.every(Number.isFinite)) throw Error(w.name + ' ' + key);
      effects[key] = table.map(n => Number(n.toFixed(5)));
    }
    if (Object.hasOwn(scenarios, w.name)) {
      const [condition, mods] = scenarios[w.name];
      const values = {};
      for (const [key, rule] of Object.entries(mods)) {
        const [idx, layers = 1, additional] = Array.isArray(rule) ? rule : [rule];
        const column = w.skill.tables[idx];
        const ranks = column.map((v, i) => Number((v * layers + (additional ? w.skill.tables[additional][i] : 0)).toFixed(5)));
        if (ranks.length !== 5 || !ranks.every(n => Number.isFinite(n) && n > 0)) throw Error(w.name + key);
        values[key] = ranks;
      }
      battle[w.name] = { path, condition, values };
    }
    rows.push({ name: w.name, path, star: Number(w.star), id: Number(w.id), attrs, growth, effects });
  }
}
if (Object.keys(battle).length !== Object.keys(scenarios).length) throw Error('Incomplete cone scenarios');
writeFileSync(new URL('../src/assets/sr/coneBattle.json', import.meta.url), JSON.stringify(battle, null, 2) + '\n');
rows.sort((a, b) => a.id - b.id);
if (!rows.length || new Set(rows.map(r => r.name)).size !== rows.length) throw Error('Duplicate names');
writeFileSync(new URL('../src/assets/sr/cones.json', import.meta.url), '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(rows.length, rows.filter(r => Object.keys(r.effects).length).length);
