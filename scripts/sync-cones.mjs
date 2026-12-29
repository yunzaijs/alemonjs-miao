// Parse the reference data and static declarations without loading plugin code.
import ts from 'typescript';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = join(process.argv[2], 'resources/meta-sr/weapon');
const folders = p =>
  readdirSync(p, { withFileTypes: true })
    .filter(f => f.isDirectory())
    .map(f => f.name);
// Numbers index skill.tables. The optional third field selects supplemental effects in original units.
const scenarios = {
  献给明日的色彩:['对全队施放欢愉技后，易伤 3 回合，固定回能 10',{vulnerable:2}],
  '当第一声「阿哈」响起':['对其他队友单体施放战技后，全队无视防御，不叠加',{allIgnore:4},[2,3]],
  欢愉满溢祝福:['对队友单体施放战技或终结技后，仅该队友获益 2 回合',{},[2]],
  残泪:['笑点 ≥10，额外暴伤生效',{cd:1}],
  '未来，有我们一起':['终结技后全队欢愉度提高 1 回合',{},[2]],
  '在世界尽头相会吧！':['仅本人为欢愉角色，装备者为星神★阿哈时计额外暴伤',{cd:1},[2]],
  今日好手气:['欢愉技增益已叠满 2 层',{},[2]],
  欢迎来到银河城:['仅计欢愉伤害无视防御，不计自施终结技笑点',{},[2]],
  嗤笑:['阿哈时刻期间',{},[1]],
  当她决定看见:['入场上上签 3 回合，每波固定回能 15',{crit:2,cd:3},[4]],
  花花世界迷人眼:['同回合已耗 4 战技点，推流生效，仅本人为欢愉角色',{},[2,3]],
  向浪花掷下盛夏:['风口触发，潮流仅计标明切换的场景。每波或每 3 次欢愉技回 1 战技点',{},[2,3]],
  放个短假:['仅欢愉技期间无视防御，常驻欢愉度沿用面板',{},[2]],
  菇菇嘎嘎历险记:['欢愉伤害易伤生效 2 回合',{},[2]],
  邂逅于下一个花季:['欢愉技后目标易伤 2 回合，常驻回能沿用面板',{vulnerable:3}],
  '多流汗，少流泪': ['忆灵在场', {bonus:2}],
  天才们的问候: ['终结技后 3 回合，仅普攻', {basic:2}],
  将光阴织成黄金: ['织锦叠满 6 层，基础速度沿用面板', {cd:[2,6],basic:[3,6]}],
  溯忆: ['忆灵回合开始，缅怀 4 层', {bonus:[1,4]}],
  记忆永不落幕: ['战技后 3 回合，全队增伤', {bonus:2}],
  '让告别，更美一些': ['自身回合失去生命值，冥花生效 2 回合', {allIgnore:2},[3]],
  胜利只在朝夕间: ['忆灵对我方施放技能后，全队增伤 3 回合', {bonus:2}],
  飞向粉色的明天: ['记忆开拓者的全队增伤，未计强化普攻', {bonus:2}],
  致长夜的星光: ['施放忆灵技后，夜色生效。忆灵专属无视防御单列', {bonus:3},[2,4]],
  爱如此刻永恒: ['忆灵对敌施放技能，仅计诗行的全队暴伤', {cd:3}],
  愿虹光永驻天空: ['施放忆灵技后敌方易伤 2 回合，缺少消耗总量，未计附加伤害', {vulnerable:4},[2,3]],
  你将起身歌唱: ['入场前 2 回合持有新声，终结技后回 1 战技点', {},[2,3]],
  焚影: ['首次召唤忆灵，恢复 1 战技点', {},[1]],
  花儿不会忘记: ['仅忆灵额外暴伤，本人常驻暴伤沿用面板', {},[2]],
  相抗: ['击杀后 2 回合', {}, [1]],
  重返幽冥: ['暴击后驱散 1 个增益，每次攻击限一次', {}, [2]],
  黑夜如影随行: ['入场或造成击破伤害后 2 回合', {}, [2]],
  驶向第二次生命: ['击破特攻 ≥150% 时加速，无视防御仅限击破', {}, [2,3]],
  灵钥: ['施放战技后，每回合限一次', {}, [1]],
  谐乐静默之后: ['终结技后 2 回合', {}, [2]],
  '忍法帖•缭乱破魔': ['入场回能，终结技后普攻两次触发雷遁', {}, [2,3]],
  幽邃: ['开战后 3 回合', {}, [1]],
  新手任务开始前: ['假设攻击已被降低防御的目标', {}, [2]],
  勿忘她的火焰: ['开战后本人和指定队友，同类不叠加。添加弱点回 1 战技点，终结技重置', {}, [2]],
  长路终有归途: ['假设击破后焚灼已命中并叠满 2 层，持续 2 回合', {}, [2]],
  好戏开演: ['施加负面状态后戏法 3 层，持续 1 回合', {bonus:[1,3]}, [2]],
  只需等待: ['攻击后加速 3 层。假设游丝命中，单列一次雷伤，不计引爆', {}, [2,3]],
  后会有期: ['普攻或战技后，随机命中一人。附加伤害单列一次', {}, [1]],
  匿影: ['战技后下一次普攻，附加伤害单列一次', {}, [1]],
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
  制胜的瞬间: ['已受击，额外防御持续至自身回合结束', { def: 3 }],
  戍御: ['施放终结技时回复自身生命', { healHp: 1 }],
  开疆: ['弱点击破后回复自身生命', { healHp: 1 }],
  无处可逃: ['击杀后按自身攻击力回复生命', { healAtk: 2 }],
  余生的第一天: ['入战后全队全属性抗性提升，同类效果一次', { teamRes: 2 }],
  朗道的选择: ['自身受击减伤，未模拟受击概率', { mitigation: 1 }],
  我们是地火: ['入战后全队减伤 5 回合，回复示例按自身已损失一半生命', { mitigation: 1, healLost: 2 }],
  一行往日的血: ['战技与终结技增伤，常驻暴击沿用面板', { skill: 2, ult: 2 }],
  '血火啊，燃烧前路': ['按施放前满生命计算，消耗超过 500 点时获得额外增伤', { spend: 3, cast: 4, highCast: 5 }],
  没有回报的加冕: ['施放终结技后 2 回合内，能量上限达到 300 点时额外加攻', { atk: 2, highEnergyAtk: 3 }],
  所见即我: ['按单次终结技能量消耗，王之娱乐生效', { spent: 3, spentCap: 4, cd: 5 }],
  琥珀: ['当前生命低于 50%，只追加低血防御', { def: 2 }],
  '这就是我啦！': ['终结技对单个目标仅追加一次防御倍率', { ultDef: 2 }],
  织造命运之线: ['每满 100 点防御计一档，受增伤上限限制', { perDef: 2, defCap: 3 }],
  宇宙市场趋势: ['受击后已施加灼烧，持续 2 回合，不暴击', { burnDef: 3 }],
  记忆的质料: ['无盾受击时获得个人护盾，持盾减伤单独列示', { shieldHp: 2, reduction: 3 }],
  秘密誓心: ['目标剩余生命比例不低于自身，常驻增伤沿用面板', { bonus: 2 }],
  梦应归于何处: ['目标已陷入溃败，易伤只影响自身击破伤害', { breakAmp: 2 }],
  命运从未公平: ['已提供护盾，目标已受前次追击易伤', { cd: 2, vulnerable: 4 }],
  两个人的演唱会: ['场上 4 名角色均持有护盾', { bonus: [2, 4] }],
  她已闭上双眼: ['自身生命降低后，团队增伤生效', { bonus: 3 }],
  愿旅途永远坦然: ['自身持有护盾', { bonus: 2 }],
  纵然山河万程: ['终结技后卫戍生效，不计召唤物额外增伤', { bonus: 4 }],
  直到明天的明天: ['自身当前生命不低于 50%', {}],
  唯有香如故: ['前次终结技已令目标陷入忘忧，持续 2 回合', {}],
  理想燃烧的地狱: ['战技点上限至少 6，已施放 4 次战技', { atk: [3,4,2] }],
  向着地平线的终点: ['追加攻击后暴伤已叠满 10 层', { cd: [2,10] }],
  于那终点再见: ['战技或追加攻击增伤，同一段只计一次', { skill: 2, follow: 2 }],
  一场谎言的终幕: ['开战后影噬生效，易伤只计一次', { atk: 2, vulnerable: 3 }],
  '我将，巡征追猎': ['追加攻击已叠满 2 层流光，只强化终结技', { ultIgnore: [2,2] }],
  '烦恼着，幸福着': ['目标已有 2 层温驯，追击额外增伤', { follow: 2, cd: [3,2] }],
  生命当付之一炬: ['目标已有减防，未添加自身弱点', { shred: 2 }],
  宇宙大生意: ['按目标拥有 7 种属性弱点的上限计算', { bonus: [2,7] }],
  向着不可追问处: ['施放终结技后 3 回合内', { skill: 2, ult: 2 }],
  银河沦陷日: ['前次攻击命中至少 2 名对应弱点敌人', { cd: 2 }],
  星火悄然闪耀: ['队友单回合消耗至少 4 点战技点，王冠生效', { allIgnore: 2, skill: 3 }],
  今日亦是和平的一日: ['入战后按能量上限计算，最多 160 点', { energyBonus: 1 }],
  当一颗星照亮夜空: ['只计常驻无视防御，未施放助战技', { allIgnore: 1 }],
  '片刻，留在眼底': ['按能量上限计算终结技增伤，最多 180 点', { energyUlt: 2 }],
  不息的演算: ['前次攻击命中 5 名敌人，本次攻击生效', { atk: [2,5] }],
  氤氲麦香的梦: ['仅终结技与追加攻击增伤', { ult: 2, follow: 2 }],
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
  灼尽炼狱的新骸: ['前次战技已施加炼狱，含装备者额外暴伤', { cd: [2,1,3] }],
  决心如汗珠般闪耀: ['目标已有攻陷，减防作用于全队', { shred: 2 }],
  重塑时光之忆: ['四种持续伤害已叠满 4 层先知', { atk: [2,4], dotIgnore: [3,4] }],
  海洋为何而歌: ['魂迷生效，装备者已施加 6 个负面效果', { dotAmp: [2,6] }],
  那无数个春天: ['卸甲已升级为穷寇，含额外易伤', { vulnerable: [2,1,3] }],
  以世界之名: ['目标有负面效果，仅战技直伤获得额外攻击力', { bonus: 1, skillAtk: 3 }],
  谎言在风中飘扬: ['茫然生效，速度达到 170 时另计失窃', { shred: 2, fastShred: 3 }],
  无边曼舞: ['目标已减防或减速，常驻暴击沿用面板', { cd: 2 }],
  行于流逝的岸: ['目标已陷入泡影，终结技额外增伤', { bonus: 2, ult: 3 }],
  假日浴场大冒险: ['前次攻击已施加易伤，常驻增伤沿用面板', { vulnerable: 2 }],
  猎物的视线: ['持续伤害增益生效', { dot: 2 }],
  孤独的疗愈: ['施放终结技后的 2 回合内', { dot: 2 }],
  延长记号: ['目标处于触电或风化状态', { bonus: 2 }],
  渊环: ['目标处于减速状态', { bonus: 1 }],
  晚安与睡颜: ['目标有 3 个负面效果', { bonus: [1, 3] }],
  雨一直下: ['目标有至少 3 个负面效果且已持有以太编码', { crit: 2, vulnerable: 3 }],
  齐颂: ['进入战斗，同类效果只计一次', { atk: 1 }],
  镂月裁云之意: ['随机三选一，本次仅按攻击力增益计算', { atk: 1 }],
  轮契: ['攻击或受击后，每回合最多一次', {}],
  调和: ['进入战斗后首回合', {}],
  记忆中的模样: ['攻击后每回合至多一次，击破特攻沿用面板', {}],
  与行星相会: ['仅与装备者同属性的伤害生效', {bonus:1}],
  '舞！舞！舞！': ['施放终结技后行动提前，不改变速度面板', {}],
  过往未来: ['战技后下一名行动的其他队友，持续 1 回合', {}],
  美梦小镇大冒险: ['上次使用普攻，童心仅强化普攻，不叠加', {basic:1}],
  芳华待灼: ['假定队内至少两名同谐，同命途角色生效', {cd:2}],
  追逐风的时候: ['仅提高击破伤害，不影响直伤', {}],
  为了明日的旅途: ['终结技后 1 回合内，仅作用于自身', {bonus:2}],
  永远的迷境饭: ['已施放 3 次战技，临时攻击力满层', {atk:[2,3]}],
  但战斗还未结束: ['战技增益仅给下一名行动的其他队友', {}],
  镜中故我: ['终结技后 3 回合内，同类效果不叠加', {bonus:2}],
  游戏尘寰: ['假面已生效，双暴仅给其他队友', {}],
  夜色流光溢彩: ['终结技消耗歌咏，当前按华彩计算', {atk:2,bonus:3}],
  回到大地的飞行: ['对同一队友施放单体战技，圣咏叠满 3 层', {}],
  如果时间是一朵花: ['进场谕示生效，持续 2 回合', {cd:2}],
  金血铭刻的时代: ['单体战技后强化目标战技，终结技攻击后回点', {}]
};
const battle = {};
const care = {};
const healingIndex = {
  献给明日的色彩:[3,'对我方全体施放欢愉技'],
  故事的下一页:[2,'忆灵攻击后'],
  物穰: [1, '战技和终结技'],
  一场术后对话: [2, '施放终结技'],
  '嘿，我在这儿': [2, '施放战技时'],
  此时恰好: [2, '效果抵抗', 3],
  何物为真: [2, '施放普攻后'],
  惊魂夜: [2, '生命值百分比最低',3],
  嘉果:[1,'恢复'],
  蕃息:[1,'行动提前'],
  同一种心情:[2,'施放战技'],
  等价交换:[1,'其他目标'],
  梦的蒙太奇:[2,'弱点击破'],
  直到明天的明天:[2,'造成的伤害提高'],
  棺的回响:[2,'不同的敌方目标',3],
  时节不居:[3,'记录治疗量'],
  唯有香如故:[2,'忘忧',3],
  暖夜不会漫长: [2, '各自生命上限']
};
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
    const conflict = attrs.length !== 7 || triplet(w.baseAttr).some((v, i) => Math.abs(v - attrs[6][i] - growth[i] * 79) > 1e-4);
    if (conflict) {
      if (w.name !== '欢迎来到银河城') throw Error(w.name);
      console.warn('Skipped conflicting base stats:', w.name);
    }
    const effects = {};
    for (const [index, key] of entries.get(w.name) ?? []) {
      const table = w.skill.tables[index];
      if (table?.length !== 5 || !table.every(Number.isFinite)) throw Error(w.name + ' ' + key);
      effects[key] = table.map(n => Number(n.toFixed(5)));
    }
    if (Object.hasOwn(healingIndex, w.name)) {
      const [index, check, extra] = healingIndex[w.name];
      const desc = w.skill.desc.replace(/<[^>]+>/g, '');
      if (path !== (w.name==='故事的下一页'?'记忆':w.name==='献给明日的色彩'?'欢愉':'丰饶') || !desc.includes(check) || (w.name === '何物为真' && !desc.includes('+800'))) throw Error('治疗条件变化 ' + w.name);
      const read = i => {
        const values = w.skill.tables[i];
        if (values?.length !== 5 || !values.every(v => Number.isFinite(v) && v > 0)) throw Error(w.name + ' 治疗倍率');
        return values.map(v => Number(v.toFixed(5)));
      };
      care[w.name] = { rates: read(index), secondary: extra ? read(extra) : undefined };
    }
    if (Object.hasOwn(scenarios, w.name)) {
      const [condition, mods, columns] = scenarios[w.name];
      const values = {};
      for (const [key, rule] of Object.entries(mods)) {
        const [idx, layers = 1, additional] = Array.isArray(rule) ? rule : [rule];
        const column = w.skill.tables[idx];
        const ranks = column.map((v, i) => Number((v * layers + (additional ? w.skill.tables[additional][i] : 0)).toFixed(5)));
        if (ranks.length !== 5 || !ranks.every(n => Number.isFinite(n) && n > 0)) throw Error(w.name + key);
        values[key] = ranks;
      }
      const harmony = path === '同谐' ? Object.values(w.skill.tables).map(column => {
        if (column.length !== 5 || !column.every(v=>Number.isFinite(v)&&v>0)) throw Error('同谐倍率 '+w.name);
        return column.map(v=>Number(v.toFixed(5)));
      }) : undefined;
      const utility = columns?.map(idx => {
        const column = w.skill.tables[idx];
        if (column.length !== 5 || !column.every(v=>Number.isFinite(v)&&v>0)) throw Error('条件倍率 '+w.name);
        return column.map(v=>Number(v.toFixed(5)));
      });
      battle[w.name] = { path, condition, values, harmony, utility };
    }
    if (!conflict) rows.push({ name: w.name, path, star: Number(w.star), id: Number(w.id), attrs, growth, effects });
  }
}
if (Object.keys(battle).length !== Object.keys(scenarios).length) throw Error('Incomplete cone scenarios');
if (rows.some(c=>c.path==='丰饶'&&!care[c.name])||Object.keys(care).length !== Object.keys(healingIndex).length) throw Error('Incomplete healing cones');
writeFileSync(new URL('../src/assets/sr/healingCones.json', import.meta.url), JSON.stringify(care, null, 2) + '\n');
writeFileSync(new URL('../src/assets/sr/coneBattle.json', import.meta.url), JSON.stringify(battle, null, 2) + '\n');
rows.sort((a, b) => a.id - b.id);
if (!rows.length || new Set(rows.map(r => r.name)).size !== rows.length) throw Error('Duplicate names');
writeFileSync(new URL('../src/assets/sr/cones.json', import.meta.url), '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(rows.length, rows.filter(r => Object.keys(r.effects).length).length);
