// 仅离线读取指定的 miao-plugin/resources 中的数值表，不加载第三方脚本。
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { format } from 'prettier';
const root = process.argv[2];
if (!root) throw Error('请提供 miao-plugin/resources 路径');
const gs = {
  钟离: ['一段伤害', '长按伤害', '技能伤害'],
  夜兰: ['', '技能伤害', '技能伤害 玄掷玲珑伤害'],
  枫原万叶: ['一段伤害', '点按技能伤害 长按技能伤害', '斩击伤害 持续伤害'],
  行秋: ['一段伤害', '技能伤害', '剑雨伤害'],
  胡桃: ['一段伤害 重击伤害', '血梅香伤害', '技能伤害 低血量时技能伤害'],
  甘雨: ['霜华矢命中伤害 霜华矢·霜华绽发伤害', '技能伤害', '冰棱伤害'],
  雷电将军: ['一段伤害', '技能伤害 协同攻击伤害', '梦想一刀基础伤害'],
  神里绫华: ['一段伤害 重击伤害', '技能伤害', '切割伤害 绽放伤害'],
  迪卢克: ['一段伤害', '一段伤害 二段伤害 三段伤害', '斩击伤害 持续伤害 爆裂伤害'],
  刻晴: ['一段伤害 重击伤害', '雷楔伤害 斩击伤害', '技能伤害 最后一击伤害'],
  香菱: ['一段伤害', '喷火伤害', '一段挥舞伤害 旋火轮伤害']
};
const sr = [
  'Archer','赛飞儿','大丽花','不死途','缇宝',
  '希儿',
  '丹恒',
  '景元',
  '砂金',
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
  '白露',
  '玲可',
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
  '托帕&账账',
  '刃',
  '镜流',
  '藿藿',
  '流萤',
  '瓦尔特',
  '花火'
];
const tables = {};
const meta = await readFile(resolve(root, '../models/dmg/DmgCalcMeta.js'), 'utf8');
const breakRows = meta.match(/export const breakBaseDmg\s*=\s*\{([^}]+)\}/)?.[1] ?? '';
const breakBase = Array.from(breakRows.matchAll(/(\d+):\s*([\d.]+)/g), ([, lv, value], i) => {
  if (Number(lv) !== i + 1 || !(Number(value) > 0)) throw Error('击破等级表异常');
  return Number(value);
});
if (breakBase.length !== 80 || breakBase[79] !== 3767.55) throw Error('击破等级表变化');

for (const game of ['gs', 'sr']) {
  for (const folder of game === 'gs'
    ? Object.keys(gs)
    : [...sr, '希儿Pro', '卡芙卡Pro', '银狼Pro', '黑天鹅Pro', '刃Pro', '镜流Pro', '藿藿Pro', '流萤Pro', '瓦尔特Pro', '花火Pro']) {
    const pro = folder.endsWith('Pro');
    const name = folder.replace(/Pro$/, '');
    const d = JSON.parse(await readFile(resolve(root, 'meta-' + game, 'character', folder, 'data.json'), 'utf8'));
    const element =
      game === 'sr'
        ? { 物理: 'physical', 量子: 'quantum', 风: 'wind', 雷: 'lightning', 冰: 'ice', 火: 'fire', 虚数: 'imaginary' }[d.elem] + '_dmg'
        : d.elem + 'Dmg';
    const skills = [];
    let vulnerability, stackAmp, ultimateAmp;
    const special = {};
    if (['刃', '镜流', '藿藿', '流萤', '瓦尔特', '花火', '砂金'].includes(name)) {
      const column = (slot, label, scale = 100) => {
        const values = Object.values(d.talent[slot].tables).find(x => x.name === label)?.values;
        if (!values || values.length !== (slot.startsWith('a') ? (pro ? 10 : 9) : 15) || !values.every(v => Number.isFinite(v) && v > 0))
          throw Error(folder + slot + label);
        return values.map(v => Number((v * scale).toFixed(6)));
      };
      const add = (source, label, title, extra = {}) => skills.push({ slot: source[0], title, bonus: element, rates: column(source, label), ...extra });
      special.hpOnly = (pro && ['刃', '镜流'].includes(name)) || name === '藿藿';
      add('a', '技能伤害', d.talent.a.name);
      if (name === '砂金') {
        const desc = d.talent.t.desc.replace(/<[^>]+>/g, '');
        if (!desc.includes('7段追加攻击') || !d.talent.q.desc.includes('惊惶')) throw Error(folder);
        const text = value => value.replace(/<[^>]+>/g, '');
        const trace = name => text(Object.values(d.treeData).find(t => t.name === name)?.desc ?? '');
        if (
          !trace('杠杆').includes('1600点，每超过100点防御力可使自身暴击率提高2.0%，最多提高48.0%') ||
          trace('宾果！').split('7.2%防御力+96').length !== 3 ||
          !trace('热手').includes('100.0%') ||
          !text(d.cons[1].desc).includes('20.0%') ||
          !text(d.cons[2].desc).includes('12.0%') ||
          !text(d.cons[4].desc).includes('40.0%') ||
          !text(d.cons[4].desc).includes('额外增加3段') ||
          !text(d.cons[6].desc).includes('150.0%')
        )
          throw Error('砂金行迹或星魂变化');
        const sets = JSON.parse(await readFile(resolve(root, 'meta-sr/artifact/data.json'), 'utf8'));
        if (
          !text(sets[103].skills[4]).includes('护盾量提高20.0%') ||
          !text(sets[128].skills[2]).includes('护盾量提高10.0%') ||
          !text(sets[128].skills[4]).includes('护盾量提高12.0%') ||
          !text(sets[128].skills[4]).includes('暴击伤害提高15.0%')
        )
          throw Error('护盾套装变化');
        special.defOnly = true;
        add('q', '技能伤害', '轮盘勋爵 · 惊惶', { ultCd: column('q', '暴击伤害提高') });
        add('t', '每段伤害', '盲注 · 单段');
        add('t', '每段伤害', '盲注 · 七段集火', { rates: column('t', '每段伤害', 700) });
      } else if (name === '流萤') {
        const desc = d.talent.e2.desc.replace(/<[^>]+>/g, '');
        if (!desc.includes('0.2*击破特攻') || !desc.includes('0.1*击破特攻') || !desc.includes('最多计算360')) throw Error(folder);
        special.burn = column('q', '击破伤害提高', 1);
        special.burnSpeed = column('q', '速度提高', 1);
        add('e', '技能伤害', '天火轰击');
        add('a2', '技能伤害', '底火斩击 · 直伤', { combustionBasic: true });
        add('e2', '目标伤害', '死星过载 · 主目标', { toughness: 3 });
        add('e2', '相邻目标伤害', '死星过载 · 相邻', { toughness: 1.5 });
      } else if (name === '瓦尔特') {
        const desc = d.talent.e.desc.replace(/<[^>]+>/g, '');
        const hits = 1 + Number(desc.match(/额外造成([0-9]+)次/)?.[1]);
        if (hits !== (pro ? 5 : 3)) throw Error(folder);
        add('e', '技能伤害', '虚空断界 · 单段');
        skills.push({ ...skills.at(-1), title: '虚空断界 · 集火', rates: column('e', '技能伤害', 100 * hits) });
        add('q', '技能伤害', '拟似黑洞');
        add('t', '附加伤害', '时空扭曲 · 单次', { additional: true });
      } else if (name === '花火') {
        special.sparkle = {
          cd: column('e', '百分比爆伤', 1),
          flat: column('e', '额外爆伤', 1),
          layer: column('t', '伤害提高', 1),
          extra: column('q', '天赋增伤每层额外提高', 1)
        };
      } else if (name === '刃') {
        if (!/90(?:\.0)?%/.test(d.talent.q.desc.replace(/<[^>]+>/g, ''))) throw Error('刃累计已损生命上限变化');
        special.hellscape = column('e', pro ? '造成的伤害提高' : '伤害提高');
        const split = slot => ({ hell: true, hpRates: pro ? undefined : column(slot, '生命倍率') });
        add('a2', pro ? '技能伤害' : '攻击倍率', '无间剑树', split('a2'));
        add('t', pro ? '追加攻击伤害' : '攻击倍率', '倏忽恩赐', split('t'));
        const lost = column('q', pro ? '累计已损生命伤害' : '已损失生命值倍率');
        for (const full of [false, true])
          add('q', pro ? '生命上限伤害' : '攻击倍率', full ? '大辟万死 · 满累计' : '大辟万死 · 零累计', { ...split('q'), lost: full ? lost : undefined });
      } else if (name === '镜流') {
        special.transCrit = column('t', '暴击率提高');
        special.transBoost = column('t', pro ? '暴伤提高' : '攻击力提高上限');
        const target = pro ? '技能伤害' : '目标伤害';
        add('e', '技能伤害', '无罅飞光');
        add('q', target, '昙华生灭');
        add('e2', target, '转魄 · 寒川映月', { trans: true });
        add('q', target, '转魄 · 昙华生灭', { trans: true });
      } else {
        special.heals = [
          ['e', '目标治疗', '战技 · 主目标'],
          ['e', '相邻目标治疗', '战技 · 相邻目标'],
          ['t', '治疗', '禳命 · 单次']
        ].map(([slot, label, title]) => ({
          title,
          slot,
          rates: column(slot, label + '·百分比生命'),
          fixed: column(slot, label + '·固定值', 1)
        }));
      }
    }
    for (const [index, slot] of (special.hpOnly === undefined ? [...'aeq'] : []).entries()) {
      const t = d.talent[slot];
      // 黑天鹅强化版终结技两列的标签与描述占位符相反，按描述位置读取。
      const swan = pro && name === '黑天鹅' && slot === 'q';
      if (swan && (!t.desc.replace(/<[^>]+>/g, '').includes('$1[i]%攻击力') || !t.desc.replace(/<[^>]+>/g, '').includes('提高$2[i]%')))
        throw Error('揭露参数变化');
      const rows = swan
        ? [[t.name, t.tables['1'].values]]
        : game === 'gs'
          ? gs[name][index].split(' ').filter(Boolean).map(key => [key, d.talentData[slot][key]])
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
        skills.push({ slot: 't', title, bonus: element, rates: source.values.map(v => Number((v * hits * 100).toFixed(4))), ...(hits===10?{action:'lordTen'}:{}) });
      }
    }
    if (game === 'sr' && ['卡芙卡', '桑博', '桂乃芬', '卢卡', '希露瓦', '黑天鹅', '椒丘'].includes(name)) {
      const column = (slot, label, scale = 1) => {
        const source = Object.values(d.talent[slot].tables).find(x => x.name === label);
        if (source?.values.length !== 15 || !source.values.every(v => Number.isFinite(v) && v > 0)) throw Error(name + slot + label);
        return source.values.map(v => Number((v * scale).toFixed(7)));
      };
      const dot = (slot, label, title, layers = 1, trigger) => {
        const field = pro ? (trigger === 'e' ? '单体持续伤害比例' : '持续伤害比例') : name === '桂乃芬' ? '灼烧伤害比例' : '额外持续伤害';
        const detonate = trigger ? { slot: trigger, rates: column(trigger, field) } : undefined;
        skills.push({ slot, title, bonus: element, rates: column(slot, label, 100 * layers), dot: true, layers, detonate });
      };
      if (name === '黑天鹅') {
        const base = column('t', '持续伤害', 100),
          per = column('t', '倍率提高', 100);
        const ignore = Number(d.talent.t.desc.replace(/<[^>]+>/g, '').match(/无视(?:该目标及其相邻目标|目标)([\d.]+)%/)?.[1]) / 100;
        if (ignore !== 0.2) throw Error('奥迹防御条件变化');
        for (const layers of [1, 3, 7, 50]) {
          skills.push({
            slot: 't',
            title: '奥迹 · ' + layers + ' 层',
            bonus: element,
            dot: true,
            layers,
            rates: base.map((v, i) => Number((v + per[i] * layers).toFixed(6))),
            naturalIgnore: pro || layers >= 7 ? ignore : 0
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
        skills.push({ slot: 't', title: '天赋追击 · 单次', bonus: element, rates: column('t', pro ? '技能伤害' : '追加伤害', 100) });
        dot('q', pro ? '持续伤害' : '回合持续伤害', '触电 · 每回合');
        dot('q', pro ? '持续伤害' : '回合持续伤害', '战技引爆 · 仅触电', 1, 'e');
        dot('q', pro ? '持续伤害' : '回合持续伤害', '终结技引爆 · 仅触电', 1, 'q');
        if (pro) {
          const desc = Object.values(d.treeData)
            .find(v => v.name === '荆棘')
            ?.desc.replace(/<[^>]+>/g, '');
          if (!desc?.includes('原伤害80%')) throw Error('荆棘参数变化');
          skills.push({ ...skills.at(-1), title: '追击引爆 · 仅触电', detonate: { slot: 't', rates: Array(15).fill(0.8) } });
        }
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
      if (name === '青雀') {
        special.tiles = { bonus: ratesOf('e','伤害提高'), attack: ratesOf('t','攻击力提高') };
        for (const [source,label,title] of [
          ['a','门前清·伤害','门前清'],
          ['a2','杠·伤害','杠上开花 · 主目标'],
          ['a2','杠·相邻目标伤害','杠上开花 · 相邻']
        ]) {
          const rates = ratesOf(source,label);
          if (rates.length !== 9) throw Error(name+label);
          skills.push({slot:'a',bonus:element,rates,title,tiles:source==='a2',side:label.includes('相邻')});
        }
      }
      if (name === '希露瓦') special.shockHit = ratesOf('t','技能伤害');
      if (name === '翡翠') {
        special.pawn = ratesOf('t','每层爆伤提高');
        special.debtor = ratesOf('e','附加伤害');
      }
      if (name === '飞霄') special.huntFinal = ratesOf('q','最后造成伤害');
      if (name === '丹恒') special.huntSlow = ratesOf('q','减速目标q伤害倍率提高');
      if (name === '素裳') special.huntSpeed = ratesOf('t','速度提高');
      const pursuits = {
        Archer: ['技能伤害','充能追击 · 单次'],
        赛飞儿: ['技能伤害','老主顾 · 单次追击'],
        大丽花: ['追加攻击伤害','共舞者 · 追击单段'],
        不死途: ['追加攻击伤害','饲饵 · 普通追击'],
        缇宝: ['追加攻击伤害','天赋追击 · 单目标']
      };
      if (pursuits[name]) {
        const text=d.talent.t.desc.replace(/<[^>]+>/g,'');
        if(!text.includes('追加攻击')||!text.includes(name==='缇宝'?'生命上限':'攻击力'))throw Error(name+'追击描述变化');
        const e=skills.find(x=>x.slot==='e'), q=skills.find(x=>x.slot==='q');
        const fraction=(slot,label)=>ratesOf(slot,label).map(v=>Number((v/100).toFixed(6)));
        if(name==='Archer'){
          if(!d.talent.e.desc.replace(/<[^>]+>/g,'').includes('叠加2层'))throw Error('回路连接');
          e.title='伪·螺旋剑 · 首次';
          const stacks=ratesOf('e','战技伤害提高');
          for(const layer of [1,2])skills.push({...e,title:'回路连接 · '+layer+'层',selfBonus:stacks.map(x=>x*layer)});
        }
        if(name==='赛飞儿'){
          const record=d.talent.q.desc.replace(/<[^>]+>/g,'');
          if(!record.includes('25.0%')||!record.includes('75.0%')||!record.includes('所有技能目标均分'))throw Error('赛飞儿记录值变化');
          q.cipher='primary';
          q.title='终结技 · 主目标直伤';
          const splash=ratesOf('q','相邻目标伤害');
          q.rates=q.rates.map((v,i)=>Number((v+splash[i]).toFixed(5)));
          add('e','相邻目标伤害','战技 · 相邻目标');
          add('q','相邻目标伤害','终结技 · 相邻直伤');
          skills.at(-1).cipher='adjacent';
        }
        if(name==='大丽花'){
          special.shred=fraction('q','防御力降低');
          const consText=id=>d.cons[id].desc.replace(/<[^>]+>/g,'');
          if(!consText(1).includes('额外提高40%')||!consText(2).includes('降低20%')||!consText(4).includes('增加5次')||
            !consText(4).includes('提高12%')||!consText(6).includes('提高150%'))throw Error('大丽花星魂数据变化');
          special.dahlia=fraction('t','弱点状态超击破伤害');
          e.breakUnits=9;
          q.title='败谢 · 单敌均摊';
        }
        if(name==='不死途'){
          special.shred=fraction('e','防御力降低');
          add('e','额外伤害','战技 · 额外一段');
        }
        if(name==='缇宝'){
          special.hpOnly=true;
          special.resDown=fraction('e','抗性穿透提高');
          special.aid={pen:{slot:'e',values:special.resDown},zone:{slot:'q',values:fraction('q','附加伤害')},taken:{slot:'q',values:fraction('q','受到的伤害提高')}};
          vulnerability=ratesOf('q','受到的伤害提高');
          skills.push({slot:'a',title:'普攻 · 相邻目标',bonus:element,rates:ratesOf('a','相邻目标伤害')});
        }
        add('t',...pursuits[name]);
        if(name==='大丽花'){
          if(!text.includes('造成5次伤害'))throw Error('共舞者段数');
          skills.at(-1).breakUnits=2.25;
          add('t','追加攻击伤害','共舞者 · 五段集火',5);
          skills.at(-1).breakUnits=11.25;
        }
        if(name==='不死途'){
          if(!d.talent.q.desc.replace(/<[^>]+>/g,'').includes('消耗4层'))throw Error('婪酣消耗');
          skills.push({...skills.at(-1),title:'强化追击 · 消耗4层',ultRate:ratesOf('q','额外伤害')});
        }
      }
      if (name === '真理医生') add('t', '追加攻击伤害', '我思故我在 · 命中');
      if (name === '貊泽') add('t', '追加攻击伤害', '猎物 · 单次追击');
      if (name === '飞霄') {
        add('q', '最多造成伤害', '凿破大荒 · 上限');
        add('t', '追加攻击伤害', '雷狩 · 单次');
        skills.at(-1).selfBonus = ratesOf('t', '造成伤害提高');
      }
      if (name === '加拉赫') special.weakness={kind:'besotted',amp:ratesOf('t','击破伤害提高')};
      if (name === '灵砂') {
        special.weakness={kind:'fire',amp:ratesOf('q','受到击破伤害提高')};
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
      if (name === '虎克') special.hookSkill = ratesOf('e2','技能伤害');
      if (name === '克拉拉') {
        special.claraBoost = ratesOf('q','伤害倍率提高');
        add('e', '反击伤害', '战技 · 标记额外伤害');
        add('t', '反击伤害', '史瓦罗 · 普通反击');
      }
      if (name === '三月七') add('t', '反击伤害', '护盾反击 · 单次');
      if (name === '彦卿') add('t', '追加攻击', '智剑连心 · 追击命中');
      if (name === '虎克') add('e', '持续伤害', '灼烧 · 每回合', 1, true);
      if (name === '雪衣') {
        add('t', '追加攻击单次伤害', '恶报 · 单段');
        add('t', '追加攻击单次伤害', '恶报 · 三段集火', 3);
        add('e','相邻目标伤害','摄伏诸恶 · 相邻');
        add('q','技能伤害','天罚贯身 · 满削韧');
        skills.at(-1).highToughness = true;
        skills.at(-1).selfBonus = ratesOf('q','伤害提高上限');
      }
      if (name === '米沙') add('q', '每段攻击伤害', '终结技 · 单段');
    }
    if (name === '玲可') special.hpOnly = true;
    if (name === '加拉赫') {
      const t = d.talent.a2.tables[1];
      if (t.name !== '技能伤害' || t.values.length !== 9) throw Error('加拉赫强化普攻');
      skills.push({ slot: 'a', title: '酒花奔涌 · 强化普攻', bonus: element, rates: t.values.map(x => Number((100 * x).toFixed(6))) });
    }
    const treatment = {
      罗刹: [
        ['e', '战技 · 单体', 'atk', '攻击力百分比', '固定生命值'],
        ['t', '结界 · 攻击者', 'atk', '攻击力百分比', '固定生命值']
      ],
      娜塔莎: [
        ['e', '战技 · 即时', 'hp', '治疗·百分比生命', '治疗·固定值'],
        ['e', '战技 · 每回合', 'hp', '复活·百分比生命', '复活·固定值'],
        ['q', '终结技 · 每人', 'hp', '百分比生命', '固定值']
      ],
      灵砂: ['e', 'q', 't'].map((slot, i) => [slot, ['战技 · 每人', '终结技 · 每人', '浮元 · 每人'][i], 'atk', '回复·百分比攻击', '回复·固定值']),
      加拉赫: [
        ['e', '战技 · 单体', 'fixed', null, '生命值回复'],
        ['t', '酩酊 · 攻击者', 'fixed', null, '生命值回复']
      ],
      白露: [
        ['e', '战技 · 首次', 'hp', '百分比生命', '固定值'],
        ['q', '终结技 · 每人', 'hp', '百分比生命', '固定值'],
        ['t', '生息 · 每次', 'hp', '生息·百分比生命', '生息·固定值'],
        ['t', '复苏 · 单体', 'hp', '复活·百分比生命', '复活·固定值']
      ],
      玲可: [
        ['e', '战技 · 即时', 'hp', '治疗·百分比', '治疗·固定值'],
        ['q', '终结技 · 每人', 'hp', '治疗·百分比生命', '治疗·固定值'],
        ['t', '持续 · 每回合', 'hp', '治疗·百分比生命', '治疗·固定值'],
        ['t', '求生反应 · 额外', 'hp', '额外治疗·百分比生命', '额外治疗·固定值'],
        ['e', '求生 · 生命上限', 'max', '生命提高·百分比生命', '生命提高·固定值']
      ]
    }[name];
    if (treatment) {
      const read = (slot, key, scale = 1) => {
        const values = Object.values(d.talent[slot].tables).find(t => t.name === key)?.values;
        if (values?.length !== 15 || values.some(x => !Number.isFinite(x) || x <= 0)) throw Error(name + slot + key);
        return values.map(x => Number((x * scale).toFixed(5)));
      };
      special.heals = treatment.map(([slot, title, stat, rate, fixed]) => ({
        delayed: name === '娜塔莎' && rate === '复活·百分比生命' ? true : undefined,
        slot,
        title,
        stat,
        rates: rate ? read(slot, rate, 100) : [],
        fixed: read(slot, fixed)
      }));
      if (name === '娜塔莎') {
        if (!d.talent.e.desc.includes('每回合开始时')) throw Error('娜塔莎持续治疗');
        special.lowHeal = read('t', '治疗量提高');
      }
      if (name === '罗刹' && !(await readFile(resolve(root, 'meta-sr/character/罗刹/calc.js'), 'utf8')).includes('0.07 + 93')) throw Error('罗刹浇灌尘身');
    }
    if (name === '驭空') {
      const stat = (slot, label) => {
        const values = Object.values(d.talent[slot].tables).find(x => x.name === label)?.values;
        if (values?.length !== 15 || !values.every(n => Number.isFinite(n) && n>0)) throw Error(name + label);
        return values.map(v=>Number(v.toFixed(6)));
      };
      special.yukong={attack:stat('e','攻击力提高'),rate:stat('q','暴击率提高'),cd:stat('q','暴击伤害提高')};
    }
    const shield = {
      砂金: ['e', '防御力百分比', '固定值', '坚垣筹码'],
      三月七: ['e', '百分比防御', '固定值', '可爱即是正义'],
      杰帕德: ['q', '百分比防御力', '固定数值', '永屹之壁']
    }[name];
    if (shield) {
      const [slot, percent, flat, title] = shield;
      const skill = d.talent[slot];
      const read = (label, scale, src = skill) => {
        const values = Object.values(src.tables).find(x => x.name === label)?.values;
        if (values?.length !== 15 || !values.every(x => Number.isFinite(x) && x > 0)) throw Error(name + label);
        return values.map(x => Number((x * scale).toFixed(6)));
      };
      const stack = skill.desc.replace(/<[^>]+>/g, '').includes('200.0%');
      if (stack !== (name === '砂金')) throw Error(name + '护盾上限');
      special.shield = { slot, title, rates: read(percent, 100), fixed: read(flat, 1), stack };
      if (name === '三月七') special.iceGuard = { tick: read('冻结回合开始伤害', 1, d.talent.q) };
      if (name === '杰帕德') special.iceGuard = { tick: read('附加伤害', 1, d.talent.e), revive: read('回复比例', 1, d.talent.t) };
    }
    if (name === '夜兰') special.hpOnly = true;
    const ids = game === 'gs' ? [...'aeq'].map(k => Number(Object.keys(d.talentId).find(id => d.talentId[id] === k))) : [];
    if (ids.some(x => !x) || !skills.length || element.includes('undefined')) throw Error(name);
    const stateRates =
      name === '胡桃' ? d.talentData.e['攻击力提高'] : name === '希儿' ? d.talent.t.tables['1'].values.map(x => Number((x * 100).toFixed(4))) : undefined;
    if (Object.hasOwn(tables, d.id)) throw Error('重复角色编号 ' + d.id);
    const table = { ...special, character: game === 'sr' ? name : undefined, ids, skills, stateRates, vulnerability, stackAmp, ultimateAmp };
    if (pro) {
      const base = tables[Number(d.id) - 1000];
      if (!base || base.character !== name || base.enhanced) throw Error(folder);
      if (name === '银狼') {
        table.shred = d.talent.q.tables['2'].values;
        table.resDown = d.talent.e.tables['2'].values;
      }
      base.enhanced = { ...table, proId: Number(d.id) };
    } else tables[d.id] = table;
  }
}
// Only personal damage and healing. Sprite damage requires separate stats or combat history.
const roster = [
  ['风堇',1409,'wind'],['长夜月',1413,'ice'],['昔涟',1415,'ice'],['遐蝶',1407,'quantum'],
  ['阿格莱雅',1402,'lightning'],['穹·记忆',8007,'ice'],['星·记忆',8008,'ice']
];

for(const [name,id,element] of roster){
 const d=JSON.parse(await readFile(resolve(root,'meta-sr/character',name,'data.json'),'utf8'));
 const hpOnly=id!==1402&&id<8000;
 if(+d.id!==id||d.weapon!=='记忆'||!d.talent.a.desc.includes(hpOnly?'生命上限':'攻击力'))throw Error(name);
 function column(key,i,scale=100){
   const values=d.talent[key].tables[i].values;
   if(!(key==='a'?[9,10]:[15]).includes(values.length)||!values.every(x=>Number.isFinite(x)&&x>0))throw Error(name+key+i);
   return values.map(x=>Number((x*scale).toFixed(6)));
 }
 const skills=(id===1407?['a','e']:['a']).map(slot=>({slot,title:d.talent[slot].name,bonus:element+'_dmg',rates:column(slot,1)}));
 const heals=id===1409?['e','q'].flatMap(slot=>[1,3].map(index=>({
   slot,title:(slot==='e'?'战技':'终结技')+(index===1?' · 每名队友':' · 小伊卡'),rates:column(slot,index),fixed:column(slot,index+1,1)
 }))):undefined;
 if(Object.hasOwn(tables,id))throw Error(name);
 // 忆灵技单独读取编号与等级，变体使用相同技能树节点。
 const groups={1409:{q:[5,6],t:[1],me:[1],mt:[1,2,3,4]},1413:{e:[1],q:[1,2,3],me:[1,2],me2:[1],mt:[1]},
   1415:{a2:[1,2],e:[1],q:[1],t:[1],me:[1],mt:[1],me2:[29]},
   1407:{e2:[1,2],q:[1],t:[1],me:[1],me2:[1,2,3],mt2:[1]},
   1402:{a2:[1,2,3,4],q:[1],me:[1,2],mt:[1]}};
 const nodes=groups[id]??{q:[1],a2:[1,2],me:[1,2],me2:[1],mt:[1,2]};
 const memory={};
 for(const [slot,cols]of Object.entries(nodes)){
   const node=d.talent[slot];
   if(!node?.id||d.talentId[node.id]!==slot)throw Error(name+slot+'技能编号变化');
   memory[slot]={id:+node.id,name:node.name,columns:cols.map(i=>{
     const v=node.tables[i].values;
     if(![7,10,15].includes(v.length)||!v.every(n=>Number.isFinite(n)&&n>0))throw Error(name+slot+i);
     return v;
   })};
 }
 tables[id]={character:id>=8000?'开拓者 (记忆)':name,hpOnly,ids:[],skills,heals,memory};
}
for(const [name,id] of [['波提欧',1315],['阮•梅',1303]]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  const duel=id===1315;
  if (+d.id!==id || d.elem!==(duel?'物理':'冰') || tables[id])throw Error(name);
  const column=(slot,key)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot[0]==='a'?9:15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values.map(v=>Number((v*100).toFixed(6)));
  };
  const hit=(slot,title)=>({slot:slot[0],title,bonus:duel?'physical_dmg':'ice_dmg',rates:column(slot,'技能伤害')});
  const weakness=duel?{kind:'physical',amp:column('e','伤害提高'),pockets:[1,2,3].map(i=>column('t',i+'层伤害'))}:
    {kind:'ice',amp:column('q','抗性穿透提高'),ult:column('q','击破伤害比例'),passive:column('t','击破伤害比例')};
  const aid=duel?undefined:{
    amp:{slot:'e',values:column('e','伤害提高').map(n=>n/100)},
    speed:{slot:'t',values:column('t','速度提高').map(n=>n/100)},
    pen:{slot:'q',values:weakness.amp.map(n=>n/100)}
  };
  tables[id]={character:name,ids:[],weakness,aid,skills:duel?[hit('a2','绝命对峙 · 强化普攻'),hit('q','终结技 · 单体')]:[hit('a','普攻 · 单体')]};
}
// 超击破按已击破单体计算，技能等级与削韧单位分别处理。
// 智识角色及晴歌。技能表内的加成按小数，攻击倍率按百分数。
for(const [name,id,elem,bonus] of [['大黑塔',1401,'冰','ice_dmg'],['那刻夏',1405,'风','wind_dmg'],['银枝',1302,'物理','physical_dmg'],['远坂凛',1508,'量子','quantum_dmg'],['姬子•启行',1510,'火','fire_dmg'],['乱破',1317,'虚数','imaginary_dmg'],['知更鸟•晴歌',1512,'风','wind_dmg']]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if(+d.id!==id||d.elem!==elem||tables[id])throw Error(name);
  const col=(slot,key='技能伤害')=>{
    const values=(typeof key==='number'?d.talent[slot].tables[key]:Object.values(d.talent[slot].tables).find(t=>t.name===key))?.values;
    const size=slot[0]==='m'?10:['a','s'].includes(slot)?([1401,1302,1317].includes(id)?9:10):15;
    if(values?.length!==size||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values;
  };
  const skills=[],study={};
  const row=(slot,title,values,action,more={})=>skills.push({slot,title,bonus,rates:values.map(v=>+(v*100).toFixed(6)),action,...more});
  const sum=(left,n,right=[],m=0)=>left.map((v,i)=>v*n+(right[i]??0)*m);
  row('a',d.talent.a.name,col('a'));
  let weakness;
  if(id===1401){
    row('e','格局打开 · 主目标',sum(col('e'),3));
    row('e','格局打开 · 相邻',sum(col('e'),2));
    for(const [action,title,n]of [['main','主目标',3],['near','相邻',2],['far','次相邻',1]])row('e','强化战技 · '+title,sum(col('e2'),n,col('e2','所有目标伤害'),1),action);
    row('q','终结技 · 每人',col('q'),'answer');
    Object.assign(study,{attack:col('q','攻击力提高'),main:col('t','主目标每层倍率'),side:col('t','相邻目标每层倍率')});
  }else if(id===1405){
    row('e','一名敌人 · 每段',col('e'),'solo');
    row('e','一名敌人 · 五段集火',sum(col('e'),5),'solo');
    row('e','五名敌人 · 每段',col('e'),'crowd');
    row('q','生息破土 · 每人',col('q'));
    study.amp=col('t','伤害提高');
  }else if(id===1302){
    row('e','公正 · 每人',col('e'));
    row('q','90 能量 · 每人',col('q'),'low');
    row('q','180 能量 · 全体首击',col('q2'),'high');
    row('q','180 能量 · 六次弹射集火',sum(col('q2'),1,col('q2','额外随机伤害'),6),'single');
    study.crit=col('t','暴击率提高');
  }else if(id===1508){
    row('e','宝石剑 · 单体',col('e'));
    for(const n of [5,10,33])row('e','强化 · '+(n*3)+' 宝石集火',sum(col('e2','群攻伤害'),1,col('e2','弹射伤害'),n));
    row('q','终结技 · 主目标',col('q','目标伤害'));
    row('q','终结技 · 其余每人',col('q','群攻伤害'));
    row('t','连携 · 本人每人',col('t2'));
    Object.assign(study,{cd:col('t','暴击伤害提高'),vuln:col('q','易伤'),link:col('t2','技能伤害1')});
  }else if(id===1510){
    for(const [mode,title]of [['judge','裁决'],['siege','歼破']]){
      row('t',title+' · 本人助战集火',sum(col('t2','群体伤害'),1,col('t2','弹射伤害'),4),mode,{assist:true});
      row('t',title+' · 队友助战集火',sum(col('t2','助战技群体伤害'),1,col('t2','助战技弹射伤害'),3),mode+'Ally',{assist:true});
      row('q',title+' · 终结技主目标',col('q','单体总伤'),mode);
      row('q',title+' · 其余每人',col('q','群体总伤'),mode+'Ally');
    }
    Object.assign(study,{amp:col('e','伤害提高'),cd:col('t','暴击伤害提高'),pen:col('t','抗性穿透提高'),extra:col('t2','弹射伤害'),judge:col('t3','伤害提高'),ult:col('t3','终结技伤害提高'),siege:col('t4','暴击伤害提高'),skill:col('t4','战技暴击伤害提高')});
  }else if(id===1317){
    row('e','初志贯彻 · 每人',col('e'));
    // s 表三列同名，按描述中的参数编号读取。前两段各自独立命中。
    row('a','强化普攻 · 主目标三段',sum(col('s',1),2,col('s',3),1),'seal');
    row('a','强化普攻 · 相邻三段',sum(col('s',2),2,col('s',3),1),'seal');
    row('a','强化普攻 · 其余每人',col('s',3),'seal');
    weakness={kind:'imaginary',amp:col('q','击破特攻提高'),initial:col('t','击破伤害'),step:col('t','击破倍率提高')};
  }else{
    if(+d.talent.me.id!==1512301||+d.talent.mt.id!==1512302)throw Error(name+' 忆灵技能编号异常');
    row('t','晴空乐手 · 每人',col('me'),'concert',{spiritHit:true});
    Object.assign(study,{energy:col('q','回复能量'),heal:col('e','生命值回复'),ignore:col('t','无视防御'),amp:col('mt','伤害提高1'),step:col('mt','伤害提高2'),vuln:col('mt','受到的伤害提高3'),me:+d.talent.me.id,mt:+d.talent.mt.id});
  }
  tables[id]={character:name,ids:[],skills,study,...(weakness?{weakness}:{}),...(id===1512?{hpOnly:true}:{})};
}
// 毁灭角色的变身和强化技能沿用来源槽位等级。单个目标与集火分别列出。
for(const [name,id,elem,bonus] of [['Saber',1014,'风','wind_dmg'],['万敌',1404,'虚数','imaginary_dmg'],['丹恒•饮月',1213,'虚数','imaginary_dmg'],['吉尔伽美什',1509,'雷','lightning_dmg'],['白厄',1408,'物理','physical_dmg']]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if(+d.id!==id||d.elem!==elem||tables[id])throw Error(name);
  const get=(slot,key)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot[0]==='a'?([1014,1509].includes(id)?10:9):15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values;
  };
  const skills=[],destruction={};
  const hit=(slot,title,key='技能伤害',form,more='',count=1)=>{
    const rates=get(slot,key).map((v,i)=>Number(((v+(more?get(slot,more)[i]*count:0))*100).toFixed(6)));
    skills.push({slot:slot[0],title,bonus,rates,...(form?{form}:{})});
  };
  const pair=(slot,title,form,key='技能伤害',side='相邻目标伤害')=>{
    hit(slot,title+' · 主目标',key,form);
    hit(slot,title+' · 相邻',side,form);
  };
  hit('a',d.talent.a.name);
  if(id===1014){
    hit('a2','强化普攻 · 三人以上每人');
    hit('a2','强化普攻 · 两人每人','技能伤害',null,'2目标伤害');
    hit('a2','强化普攻 · 对单','技能伤害',null,'1目标伤害');
    pair('e','风王铁槌');
    pair('e','四点炉心','core');
    hit('q','誓约胜利之剑 · 每人');
    hit('q','终结技 · 十段集火合计','技能伤害',null,'随机伤害',10);
    destruction.core=get('e','伤害倍率提高');
    destruction.amp=get('t','造成的伤害提高');
  }else if(id===1404){
    pair('e','万死无悔');
    pair('e2','弑神登神','vendetta');
    pair('q','终结技');
    pair('q','血仇终结技','blood');
    destruction.recover=get('q','生命值回复');
    destruction.enter=get('t','生命值回复');
  }else if(id===1213){
    skills[0].form='plain';
    hit('a2','瞬华 · 三段','瞬华·单体伤害','first');
    pair('a2','天矢阴','second','天矢阴·单体伤害','天矢阴·相邻目标伤害');
    pair('a2','盘拏耀跃','third','盘拏耀跃·单体伤害','盘拏耀跃·相邻目标伤害');
    pair('q','终结技','wave','目标伤害');
    destruction.stacks=get('t','伤害提高');
    destruction.roar=get('e','暴击伤害提高');
  }else if(id===1509){
    pair('e','王之财宝','treasure','单体伤害','扩散伤害');
    hit('q','天地乖离 · 每人','群攻伤害');
    hit('q','终结技 · 十段集火合计','群攻伤害','rain','弹射伤害',10);
    hit('t2','连携追击 · 自身每人');
    destruction.ignore=get('e','无视防御');
    destruction.ult=get('t','终结技伤害提高');
    destruction.link=get('t2','技能伤害1');
    destruction.energy=d.sp;
  }else{
    pair('e','黎明创世');
    pair('a2','血棘渡亡','khaslana');
    hit('e1','弑魂焚诏 · 集火','技能伤害','counter','随机伤害',4);
    hit('e2','死星天裁 · 四点集火','技能伤害','meteor');
    hit('q','最后一击 · 对单','技能伤害','finish');
    destruction.cd=get('t','暴伤提高');
    destruction.attack=get('t2','攻击力提高');
  }
  for(const skill of skills)skill.side=skill.title.endsWith(' · 相邻')||undefined;
  tables[id]={character:name,ids:[],skills,destruction,...(id===1404?{hpOnly:true}:{})};
}
// 虚无角色的直伤、持续伤害与减益逐列核验。倍率用百分数，减益保留小数。
for(const [name,id,elem,bonus] of [['佩拉',1106,'冰','ice_dmg'],['黄泉',1308,'雷','lightning_dmg'],['海瑟音',1410,'物理','physical_dmg'],['千冶•刃',1507,'火','fire_dmg']]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if(+d.id!==id || d.elem!==elem || tables[id]) throw Error(name);
  const col=(slot,key,factor=1)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot[0]==='a'?(id>=1400?10:9):15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values.map(v=>Number((v*factor).toFixed(6)));
  };
  const skills=[];
  const hit=(slot,title,key='技能伤害',opts={})=>skills.push({slot:slot[0],title,bonus,rates:col(slot,key,100),...opts});
  hit(id===1507?'a2':'a',id===1507?'淬锋 · 强化普攻':d.talent.a.name);
  const debuff={};
  if(id===1106){
    hit('e',d.talent.e.name);
    hit('q','领域压制 · 每人');
    debuff.shred=col('q','防御力降低');
    debuff.energy=col('t','额外恢复能量');
  }else if(id===1308){
    hit('e','八雷飞渡 · 主目标','单体伤害');
    hit('e','八雷飞渡 · 相邻','相邻目标伤害');
    hit('q','终结技 · 单体集火','单体伤害',{focus:true});
    hit('q','终结技 · 未持花目标','相邻目标伤害');
    debuff.pen=col('t','全属性抗性降低');
  }else if(id===1410){
    hit('e','泛音 · 每人');
    hit('q','绝海回涛 · 每人');
    for(const [title,kind] of [['风化','wind'],['灼烧','fire'],['触电','lightning'],['裂伤上限','physical']]){
      hit('t',title+' · 每层',kind==='physical'?'持续伤害上限':'持续伤害',{dot:true,bonus:kind+'_dmg'});
    }
    hit('q','结界 · 单次追加','持续伤害',{dot:true});
    debuff.shred=col('q','防御力降低');
    debuff.amp=col('e','受到的伤害提高');
  }else{
    const bounce=col('e','弹射伤害',100);
    hit('e','刃下归葬 · 主击');
    hit('e','刃下归葬 · 四次弹射集火','技能伤害',{rates:col('e','技能伤害',100).map((n,i)=>+(n+bounce[i]*4).toFixed(6))});
    skills.push({...skills.at(-1),title:'天赋追击 · 四次弹射集火',follow:true});
    hit('q2','千冶铸一 · 每人');
    debuff.shred=col('q','防御力降低');
    debuff.ultAmp=col('q','易伤提高');
    debuff.cd=col('q','暴击伤害提高');
  }
  tables[id]={character:name,ids:[],skills,debuff,...(id===1507?{hpOnly:true}:{})};
}
for(const [name,id,elem] of [['符玄',1208,'量子'],['丹恒•腾荒',1414,'物理']]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if(+d.id!==id || d.elem!==elem || tables[id]) throw Error(name);
  const column=(slot,key,factor=1)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot==='a'?(id===1414?10:9):15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values.map(v=>Number((v*factor).toFixed(6)));
  };
  const bonus=id===1208?'quantum_dmg':'physical_dmg';
  const skills=[{slot:'a',title:d.talent.a.name,bonus,rates:column('a','技能伤害',100)}];
  if(id===1208){
    skills.push({slot:'q',title:'天律大衍 · 每人',bonus,rates:column('q','技能伤害',100)});
    tables[id]={character:name,ids:[],hpOnly:true,skills,matrix:{hp:column('e','生命上限提高'),crit:column('e','暴击率提高'),reduction:column('t','受到的伤害降低'),recovery:column('t','回复生命值比例')}};
  }else{
    const shield=slot=>({ratio:column(slot,'护盾•百分比攻击'),flat:column(slot,'护盾•固定值')});
    skills.push({slot:'q',title:'终结技 · 每人',bonus,rates:column('q','全体伤害',100)},
      {slot:'q',title:'强化龙灵 · 自身追击',bonus,rates:column('q','追加攻击伤害',100),follow:true,dragon:true});
    tables[id]={character:name,ids:[],skills,dragon:{e:shield('e'),q:shield('q'),t:shield('t'),ally:column('q','附加伤害')}};
  }
}
// 同谐角色的辅助列保留原始小数和固定值，不把固定速度、固定攻击误当百分比。
for(const [name,id,elem,bonus,fields] of [
  ['艾丝妲',1009,'火','fire_dmg',{speed:'q速度提高',attack:'t攻击力提高'}],
  ['布洛妮娅',1101,'风','wind_dmg',{amp:'e伤害提高',attack:'q攻击力提高',cd:'q百分比暴伤',flat:'q固定暴伤',advance:'t行动提前'}],
  ['停云',1202,'雷','lightning_dmg',{attack:'e攻击力提高',cap:'e攻击力上限',extra:'e附加伤害',amp:'q伤害提高',hit:'t附加伤害'}],
  ['寒鸦',1215,'物理','physical_dmg',{speed:'q速度提升',attack:'q攻击力提高',amp:'t伤害提高'}],
  ['星期日',1313,'虚数','imaginary_dmg',{amp:'e造成的伤害提高',extra:'e增伤额外提高',cd:'q爆伤提高·百分比',flat:'q爆伤提高·固定值',rate:'t暴击率提高'}],
  ['知更鸟',1309,'物理','physical_dmg',{amp:'e伤害提高',attack:'q攻击力提高百分比',flat:'q攻击力提高固定值',cd:'t暴伤提高'}],
  ['刻律德菈',1412,'风','wind_dmg',{cd:'e战技暴伤提高',pen:'e抗性穿透提高',attack:'t攻击力'}]
]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if (+d.id!==id || d.elem!==elem || tables[id])throw Error(name);
  const column=(slot,key)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot==='a'?(id===1412?10:9):15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values;
  };
  const aid=Object.fromEntries(Object.entries(fields).map(([key,[slot,...rest]])=>[key,{slot,values:column(slot,rest.join(''))}]));
  const skills=[];
  const add=(slot,title,scale=1,extra={},key='技能伤害')=>skills.push({slot,title,bonus,rates:column(slot,key).map(v=>Number((v*scale*100).toFixed(6))),...extra});
  add('a',d.talent.a.name);
  if(id===1009){
    add('e','战技 · 单段');
    add('e','战技 · 五段集火',5);
    add('a','火花 · 灼烧每回合',0.5,{dot:true,requiresSpark:true});
  }
  if(id===1215)add('e',d.talent.e.name);
  if(id===1309)add('q','协奏 · 每次附加',1,{additional:true,concerto:true},'附加伤害');
  if(id===1412){
    add('q','终结技 · 每人');
    add('t','军功 · 单次附加',1,{additional:true},'附加伤害');
  }
  tables[id]={character:name,ids:[],aid,skills};
}
// 两种开拓者形态与巡猎三月七按独立编号读取，避免同名角色误用倍率。
for (const [name,id,elem] of [['穹·毁灭',8001,'物理'],['星·毁灭',8002,'物理'],['穹·存护',8003,'火'],['星·存护',8004,'火'],['三月七·巡猎',1224,'虚数']]) {
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  if (+d.id!==id || d.elem!==elem || tables[id])throw Error(name);
  const column=(slot,key,scale=100)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot[0]==='a'?9:15)||!values.every(v=>Number.isFinite(v)&&v>0)) throw Error(name+slot+key);
    return values.map(v=>Number((v*scale).toFixed(6)));
  };
  const bonus={物理:'physical_dmg',火:'fire_dmg',虚数:'imaginary_dmg'}[elem];
  const hit=(slot,key,title,extra={})=>({slot:slot[0],title,bonus,rates:column(slot,key),...extra});
  const skills=[hit('a','技能伤害',d.talent.a.name)];
  const table={character:elem==='物理'?'开拓者 (物理)':elem==='火'?'开拓者 (火)':'三月七 (虚数)',ids:[],skills};
  if(elem==='物理'){
    table.trailAttack=column('t','攻击力提高');
    skills.push(hit('e','技能伤害','战技 · 主目标',{spirit:true}),hit('q','单体伤害','再见安打 · 单体'),
      hit('q','扩散伤害','安息全垒打 · 主目标',{spirit:true}),hit('q','扩散伤害·相邻目标','安息全垒打 · 相邻'),hit('e','技能伤害','战技 · 相邻'));
  } else if(elem==='火'){
    table.shield={slot:'t',title:'筑城者遗宝',rates:column('t','百分比防御'),fixed:column('t','固定值',1),stack:false};
    skills[0].soulDef=25;
    skills.push(hit('a2','技能伤害','强化普攻 · 主目标',{soulDef:50}),hit('a2','相邻目标伤害','强化普攻 · 相邻',{soulDef:50}),
      hit('q','攻击力倍率','终结技 · 每人',{defRates:column('q','防御力倍率')}));
    const all=hit('a2','技能伤害','强化普攻 · 三人合计',{soulDef:150});
    all.rates=all.rates.map((v,i)=>Number((v+2*skills[2].rates[i]).toFixed(6)));
    skills.push(all);
  } else {
    table.masterRates=column('e','附加伤害');
    table.masterSpeed=column('e','速度提高');
    table.huntBoost=column('t','伤害提高');
    skills.push(hit('q','技能伤害','终结技 · 单体'));
    for(const [title,count,after] of [['强化普攻 · 单段',1,false],['强化普攻 · 平均',4.176,false],['强化普攻 · 六段',6,false],['终结技后 · 平均',6.952,true],['终结技后 · 八段',8,true]]){
      skills.push(hit('a2','技能伤害',title,{huntHits:count,afterUlt:after}));
    }
  }
  tables[id]=table;
}
for (const [name,id] of [['忘归人',1225],['穹·同谐',8005],['星·同谐',8006]]) {
  const d=JSON.parse(await readFile(resolve(root,'meta-sr','character',name,'data.json'),'utf8'));
  const fox=id===1225;
  if (+d.id!==id || d.elem!==(fox?'火':'虚数') || tables[id])throw Error(name);
  const column=(slot,key,factor=1)=>{
    const values=Object.values(d.talent[slot].tables).find(t=>t.name===key)?.values;
    if(values?.length!==(slot[0]==='a'?9:15)||!values.every(v=>Number.isFinite(v)&&v>0))throw Error(name+slot+key);
    return values.map(v=>Number((v*factor).toFixed(6)));
  };
  const hit=(slot,key,title,breakUnits,hits=1)=>({
    slot:slot[0],title,bonus:fox?'fire_dmg':'imaginary_dmg',breakUnits,rates:column(slot,key,100*hits)
  });
  const desc=i=>d.cons[i].desc.replace(/<[^>]+>/g,'');
  if(fox){
    if(!desc(1).includes('50.0%')||!desc(4).includes('20.0%')||!desc(6).includes('50.0%'))throw Error(name+'星魂');
    tables[id]={character:name,ids:[],fox:column('t','超击破伤害'),shred:column('e','防御力降低'),
      breakBuff:column('e','击破特攻提高'),skills:[
        hit('a2','技能伤害','强化普攻 · 主目标',1),
        hit('a2','相邻目标伤害','强化普攻 · 相邻目标',0.5),
        hit('q','技能伤害','终结技 · 每个目标',2)
      ]};
  }else{
    const trace=n=>Object.values(d.treeData).find(v=>v.name===n)?.desc??'';
    if(!trace('卫我起舞').includes('60%')||!trace('随波逐流').includes('100%')||!desc(4).includes('15%')||!desc(6).includes('2次'))throw Error(name+'伴舞');
    tables[id]={character:'开拓者 (同谐)',ids:[],breakBuff:column('q','击破特攻提高'),aid:{buff:{slot:'q',values:column('q','击破特攻提高')},energy:{slot:'t',values:column('t','能量恢复')}},skills:[
      hit('a','技能伤害','普攻 · 单目标',1),hit('e','技能伤害','战技 · 五段集火',3,5)
    ]};
  }
}
const joyRows = meta.match(/export const elationBaseDmg\s*=\s*\{([^}]+)\}/)?.[1] ?? '';
const joyBase = Array.from(joyRows.matchAll(/(\d+):\s*([\d.]+)/g), ([, lv, value], i) => {
  if (+lv !== i+1 || !(+value>0)) throw Error('欢愉等级表异常');
  return +value;
});
if (joyBase.length!==80||joyBase[79]!==7535.11) throw Error('欢愉等级表变化');
for(const [name,id,element,hits] of [['火花',1501,'fire',20],['爻光',1502,'physical',5]]){
 const d=JSON.parse(await readFile(resolve(root,'meta-sr/character',name,'data.json'),'utf8'));
 const {a,xe}=d.talent;
 if (+d.id!==id || d.weapon!=='欢愉'|| !a.desc.includes('攻击力') || !xe.desc.replace(/<[^>]+>/g,'').includes(hits+'次') || d.talentId[id*1000+420]!=='xe'||tables[id]) throw Error(name);
 const rates=(t,k)=>t.tables[k].values.map(x=>Number((x*100).toFixed(6)));
 const joy={title:xe.name,hits,area:rates(xe,1),bounce:rates(xe,2)};
 if([joy.area,joy.bounce].some(col=>col.length!==15||col.some(n=>!(n>0))))throw Error(name+'欢愉技');
 tables[id]={character:name,ids:[],joy,skills:[{slot:'a',title:a.name,bonus:element+'_dmg',rates:rates(a,1)}]};
}
for(const [name,id] of [['真珠',1503],['星神★阿哈',1511],['穹·欢愉',8009],['星·欢愉',8010]]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr/character',name,'data.json'),'utf8'));
  const {a,e,q,xe}=d.talent;
  if (+d.id!==id||d.weapon!=='欢愉'||d.talentId[id*1000+420]!=='xe'||tables[id]) throw Error(name);
  function rates(t,k=1,scale=100){
    const values=t.tables[k].values;
    if(values.length!==(t===a?10:15)||!values.every(n=>n>0))throw Error(name+t.name);
    return values.map(n=>Number((n*scale).toFixed(6)));
  }
  const pearl=id===1503,aha=id===1511;
  const bonus=pearl?'ice_dmg':aha?'quantum_dmg':'lightning_dmg';
  const skills=[{slot:'a',title:a.name,bonus,rates:rates(a)}];
  if(aha){
    const total=rates(q,2).map((v,i)=>Number((v+q.tables[3].values[i]*q.tables[4].values[i]*100).toFixed(5)));
    skills.push({slot:'e',title:e.name,bonus,rates:rates(e,2)},{slot:'q',title:q.name,bonus,rates:total});
  }else if(!pearl)skills.push({slot:'e',title:e.name,bonus,rates:rates(e)});
  const joy={title:xe.name,teamTruth:aha?rates(xe,2):undefined,hits:id>=8009?8:0,area:rates(xe,id>=8009?2:1),bounce:id>=8009?rates(xe):[],team:pearl?[1,2,3,4].map(i=>rates(xe,i)):undefined,energy:d.sp};
  const heals=pearl?[{slot:'e',title:'战技 · 全队每人',stat:'def',rates:rates(e),fixed:rates(e,2,1)},{slot:'e',title:'战技 · 最低血量者额外回复',stat:'def',rates:rates(e),fixed:rates(e,2,1)}]:undefined;
  tables[id]={character:id>=8009?'开拓者 (欢愉)':name,ids:[],joy,defOnly:pearl,skills,heals};
}
for(const [name,id,bonus] of [['绯英',1505,'physical_dmg'],['砂金•戏浪',1513,'quantum_dmg'],['银狼LV.999',1506,'imaginary_dmg']]){
  const d=JSON.parse(await readFile(resolve(root,'meta-sr/character',name,'data.json'),'utf8'));
  const {a,a2,e,q,t,xe,xe2}=d.talent;
  const wolf=id===1506, summer=id===1513;
  if (+d.id!==id || d.weapon!=='欢愉' || d.talentId[id*1000+420]!=='xe' || ((summer||wolf)&&d.talentId[id*1000+421]!=='xe2') || tables[id]) throw Error(name);
  function rates(skill,k=1,count=1){
    const values=skill.tables[k].values;
    if(values.length!==((skill===a||skill===a2)?10:15)||!values.every(n=>n>0))throw Error(name+skill.name);
    return values.map(n=>Number((100*n*count).toFixed(6)));
  }
  const skills=[{slot:'a',title:a.name,bonus,rates:rates(a)},{slot:'e',title:e.name,bonus,rates:rates(e)}];
  if(wolf)skills.push({slot:'a',title:'狼尊时刻 · 100 段合计',bonus,rates:rates(a2)});
  else if(summer)skills.push({slot:'q',title:q.name,bonus,rates:rates(q)});
  else {
    const bounce=rates(q,2,5);
    skills.push({slot:'q',title:q.name,bonus,rates:rates(q).map((n,i)=>Number((n+bounce[i]).toFixed(6)))},
      {slot:'t',title:'狐狸老师 · 240 能量',bonus,rates:rates(t)});
  }
  const joy={title:wolf?xe2.name:xe.name,skillId:wolf?id*1000+421:undefined,energy:d.sp,hits:summer?10:0,
    area:wolf?rates(xe2,1,6):rates(xe),bounce:summer?rates(xe,2):[],
    alternate:summer?{title:xe2.name,area:rates(xe2),bounce:rates(xe2,2,10),heat:rates(xe2,3)}:undefined};
  tables[id]={character:name,ids:[],skills,joy};
}
const code =
  "// 由 scripts/sync-damage.mjs 生成，倍率单位为百分比。\nimport type { SkillTable } from './damage';\n" +
  'export const joyBase=' + JSON.stringify(joyBase) + ';\nexport const breakBase=' +
  JSON.stringify(breakBase) +
  ';\nexport const tables:Record<number,SkillTable>=' +
  JSON.stringify(tables).replace(/"(\d+)":/g, '$1:');
await writeFile(
  new URL('../src/model/miao/damageTables.ts', import.meta.url),
  await format(code, { parser: 'typescript', printWidth: 150, singleQuote: true, trailingComma: 'none' })
);
console.log(
  Object.keys(tables).length,
  'characters',
  Object.values(tables).reduce((n, t) => n + t.skills.length, 0),
  'skills',
  Object.values(tables).filter(t => t.enhanced).length,
  'enhanced variants'
);
