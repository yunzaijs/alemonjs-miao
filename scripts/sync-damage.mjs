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
const sr = [
  '希儿',
  '丹恒',
  '景元',
  '银狼',
  '黑塔',
  '姬子',
  '彦卿',
  '青雀',
  '驭空',
  '卡芙卡',
  '桑博',
  '桂乃芬',
  '克拉拉',
  '阿兰',
  '虎克',
  '米沙',
  '雪衣',
  '三月七',
  '杰帕德',
  '罗刹',
  '娜塔莎',
  '加拉赫',
  '素裳',
  '卢卡',
  '希露瓦',
  '黑天鹅',
  '椒丘',
  '真理医生',
  '飞霄',
  '云璃',
  '翡翠',
  '灵砂',
  '貊泽',
  '托帕&账账'
];
const tables = {};
for (const game of ['gs', 'sr']) {
  for (const name of game === 'gs' ? Object.keys(gs) : sr) {
    const d = JSON.parse(await readFile(resolve(root, 'meta-' + game, 'character', name, 'data.json'), 'utf8'));
    const element =
      game === 'sr'
        ? { 物理: 'physical', 量子: 'quantum', 风: 'wind', 雷: 'lightning', 冰: 'ice', 火: 'fire', 虚数: 'imaginary' }[d.elem] + '_dmg'
        : d.elem + 'Dmg';
    const skills = [];
    let vulnerability, stackAmp, ultimateAmp;
    for (const [index, slot] of [...'aeq'].entries()) {
      const t = d.talent[slot];
      const rows =
        game === 'gs'
          ? gs[name][index].split(' ').map(key => [key, d.talentData[slot][key]])
          : Object.values(t.tables)
              .filter(
                x =>
                  x.name === '技能伤害' ||
                  (slot === 'e' &&
                    ((['卡芙卡', '虎克', '米沙', '雪衣', '卢卡'].includes(name) && x.name === '单体伤害') ||
                      (['桂乃芬', '椒丘'].includes(name) && x.name === '目标伤害')))
              )
              .map(x => [name === '桑博' && slot === 'e' ? t.name + ' · 单段' : t.name, x.values]);
      for (const [title, rates] of rows) {
        if (!rates?.length || !rates.every(x => Number.isFinite(x) && x > 0)) throw Error(name + slot + title);
        const bonus = game === 'gs' && slot === 'a' && name !== '甘雨' ? 'phyDmg' : element;
        skills.push({ slot, title, bonus, rates: game === 'gs' ? rates : rates.map(x => Number((x * 100).toFixed(4))) });
      }
    }
    if (game === 'sr' && ['景元', '姬子', '黑塔'].includes(name)) {
      if (name === '姬子') {
        // Keep the existing ultimate at index 2.
        const main = d.talent.e.tables['1'];
        if (main.name !== '主目标伤害' || main.values.length !== 15 || !main.values.every(v => Number.isFinite(v) && v > 0)) throw Error('姬子战技');
        skills.push({ slot: 'e', title: d.talent.e.name + ' · 主目标', bonus: element, rates: main.values.map(v => Number((v * 100).toFixed(4))) });
      }
      const talent = d.talent.t;
      const source = talent.tables['1'];
      if (
        source.name !== '技能伤害' ||
        !talent.desc.includes('追加攻击') ||
        source.values.length !== 15 ||
        !source.values.every(v => Number.isFinite(v) && v > 0)
      )
        throw Error(name + ' 追加攻击');
      for (const hits of name === '景元' ? [1, 10] : [1]) {
        const title = name === '景元' ? (hits === 1 ? '神君 · 单段' : '神君 · 十段集火') : talent.name + ' · 单次';
        skills.push({ slot: 't', title, bonus: element, rates: source.values.map(v => Number((v * hits * 100).toFixed(4))) });
      }
    }
    if (game === 'sr' && ['卡芙卡', '桑博', '桂乃芬', '卢卡', '希露瓦', '黑天鹅', '椒丘'].includes(name)) {
      const column = (slot, label, scale = 1) => {
        const source = Object.values(d.talent[slot].tables).find(x => x.name === label);
        if (source?.values.length !== 15 || !source.values.every(v => Number.isFinite(v) && v > 0)) throw Error(name + slot + label);
        return source.values.map(v => Number((v * scale).toFixed(7)));
      };
      const dot = (slot, label, title, layers = 1, trigger) => {
        const detonate = trigger ? { slot: trigger, rates: column(trigger, name === '桂乃芬' ? '灼烧伤害比例' : '额外持续伤害') } : undefined;
        skills.push({ slot, title, bonus: element, rates: column(slot, label, 100 * layers), dot: true, layers, detonate });
      };
      if (name === '黑天鹅') {
        const base = column('t', '持续伤害', 100),
          per = column('t', '倍率提高', 100);
        const ignore = Number(d.talent.t.desc.replace(/<[^>]+>/g, '').match(/无视该目标及其相邻目标([\d.]+)%/)?.[1]) / 100;
        if (ignore !== 0.2) throw Error('奥迹防御条件变化');
        for (const layers of [1, 3, 7, 50]) {
          skills.push({
            slot: 't',
            title: '奥迹 · ' + layers + ' 层',
            bonus: element,
            dot: true,
            layers,
            rates: base.map((v, i) => Number((v + per[i] * layers).toFixed(6))),
            naturalIgnore: layers >= 7 ? ignore : 0
          });
        }
      } else if (name === '希露瓦') dot('e', '触电持续伤害', '触电 · 每回合');
      else if (name === '椒丘') {
        vulnerability = column('t', '1层伤害提高', 100);
        stackAmp = column('t', '叠加伤害提高', 100).map(v => Number(v.toFixed(4)));
        ultimateAmp = column('q', '终结技伤害提高', 100);
        dot('t', '持续伤害', '烬煨 · 每回合');
      } else if (name === '卢卡') {
        vulnerability = column('q', '伤害提高', 100).map(v => Number(v.toFixed(4)));
        dot('e', '持续伤害', '裂伤 · 单回合上限');
      } else if (name === '卡芙卡') {
        skills.push({ slot: 't', title: '天赋追击 · 单次', bonus: element, rates: column('t', '追加伤害', 100) });
        dot('q', '回合持续伤害', '触电 · 每回合');
        dot('q', '回合持续伤害', '战技引爆 · 仅触电', 1, 'e');
        dot('q', '回合持续伤害', '终结技引爆 · 仅触电', 1, 'q');
      } else if (name === '桑博') {
        vulnerability = column('q', '受持续伤害提高', 100);
        dot('t', '回合开始受到伤害', '风化 · 一层');
        dot('t', '回合开始受到伤害', '风化 · 五层', 5);
      } else {
        vulnerability = column('t', '伤害提高', 100).map(v => Number(v.toFixed(4)));
        dot('e', '持续伤害', '灼烧 · 每回合');
        dot('e', '持续伤害', '终结技引爆 · 仅灼烧', 1, 'q');
      }
    }
    if (game === 'sr') {
      const add = (slot, label, title, scale = 1, dot = false) => {
        const rates = Object.values(d.talent[slot].tables).find(x => x.name === label)?.values;
        if (rates?.length !== 15 || !rates.every(v => Number.isFinite(v) && v > 0)) throw Error(name + slot + label);
        skills.push({ slot, title, bonus: element, rates: rates.map(v => Number((v * scale * 100).toFixed(5))), ...(dot ? { dot: true, layers: 1 } : {}) });
      };
      const ratesOf = (slot, label) => {
        const values = Object.values(d.talent[slot].tables).find(x => x.name === label)?.values;
        if (!values?.length || !values.every(v => v > 0 && Number.isFinite(v))) throw Error(name + slot + label);
        return values.map(v => Number((100 * v).toFixed(5)));
      };
      if (name === '真理医生') add('t', '追加攻击伤害', '我思故我在 · 命中');
      if (name === '貊泽') add('t', '追加攻击伤害', '猎物 · 单次追击');
      if (name === '飞霄') {
        add('q', '最多造成伤害', '凿破大荒 · 上限');
        add('t', '追加攻击伤害', '雷狩 · 单次');
        skills.at(-1).selfBonus = ratesOf('t', '造成伤害提高');
      }
      if (name === '灵砂') {
        add('t', '全体伤害', '浮元 · 群攻单体');
        add('t', '随机单体伤害', '浮元 · 额外单体');
      }
      if (name === '翡翠') {
        skills.unshift({ slot: 'a', title: '挞楚抽薪 · 主目标', bonus: element, rates: ratesOf('a', '目标伤害') });
        add('t', '技能伤害', '剔烁之牙 · 单次');
        skills.push({ ...skills.at(-1), title: '剔烁之牙 · 强化', ultRate: ratesOf('q', '追加攻击倍率提高') });
      }
      if (name === '托帕&账账') {
        const e = skills.find(s => s.slot === 'e');
        if (!e || !d.talent.e.desc.replace(/<[^>]+>/g, '').includes('被视为发动了追加攻击')) throw Error(name);
        e.title = '负债证明 · 战技';
        e.follow = true;
        add('t', '技能伤害', '账账 · 自主行动');
        for (const skill of skills.slice(1)) {
          skill.debt = ratesOf('e', '追加攻击伤害提高');
          skills.push({ ...skill, title: skill.title + '强化', ultRate: ratesOf('q', '伤害倍率提高'), ultCd: ratesOf('q', '暴击伤害提高') });
        }
      }
      if (name === '云璃') {
        add('e', '目标伤害', '飞铗震赫 · 主目标');
        add('t', '反击·目标伤害', '闪铄 · 主目标');
        for (const [label, title] of [
          ['反击·目标伤害', '勘破 · 主目标'],
          ['勘破灭·随机伤害', '勘破灭 · 随机单段']
        ]) {
          add('q', label, title);
          Object.assign(skills.at(-1), { follow: true, ultCd: ratesOf('q', '暴击伤害提高') });
        }
      }
      if (name === '克拉拉') {
        add('e', '反击伤害', '战技 · 标记额外伤害');
        add('t', '反击伤害', '史瓦罗 · 普通反击');
      }
      if (name === '三月七') add('t', '反击伤害', '护盾反击 · 单次');
      if (name === '彦卿') add('t', '追加攻击', '智剑连心 · 追击命中');
      if (name === '虎克') add('e', '持续伤害', '灼烧 · 每回合', 1, true);
      if (name === '雪衣') {
        add('t', '追加攻击单次伤害', '恶报 · 单段');
        add('t', '追加攻击单次伤害', '恶报 · 三段集火', 3);
      }
      if (name === '米沙') add('q', '每段攻击伤害', '终结技 · 单段');
    }
    const ids = game === 'gs' ? [...'aeq'].map(k => Number(Object.keys(d.talentId).find(id => d.talentId[id] === k))) : [];
    if (ids.some(x => !x) || !skills.length || element.includes('undefined')) throw Error(name);
    const stateRates =
      name === '胡桃' ? d.talentData.e['攻击力提高'] : name === '希儿' ? d.talent.t.tables['1'].values.map(x => Number((x * 100).toFixed(4))) : undefined;
    if (Object.hasOwn(tables, d.id)) throw Error('重复角色编号 ' + d.id);
    tables[d.id] = { character: game === 'sr' ? name : undefined, ids, skills, stateRates, vulnerability, stackAmp, ultimateAmp };
  }
}
const code =
  "// 由 scripts/sync-damage.mjs 生成，倍率单位为百分比。\nimport type { SkillTable } from './damage';\nexport const tables:Record<number,SkillTable>=" +
  JSON.stringify(tables).replace(/"(\d+)":/g, '$1:');
await writeFile(
  new URL('../src/model/miao/damageTables.ts', import.meta.url),
  await format(code, { parser: 'typescript', printWidth: 150, singleQuote: true, trailingComma: 'none' })
);
console.log(
  Object.keys(tables).length,
  'characters',
  Object.values(tables).reduce((n, t) => n + t.skills.length, 0),
  'skills'
);
