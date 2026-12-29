import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { damage } from '../lib/model/miao/damage.js';
import { miaoRouteRules } from '../lib/constants/mihoyo.js';

const data = JSON.parse(readFileSync(new URL('../src/assets/sr/coneBattle.json', import.meta.url)));
const paths = {
  欢愉: ['火花',1501],
  记忆: ['星·记忆',8008],
  毁灭: ['克拉拉', 1107],
  存护: ['杰帕德', 1104],
  丰饶: ['罗刹', 1203],
  巡猎: ['希儿', 1102],
  同谐: ['驭空', 1207],
  虚无: ['银狼', 1006],
  智识: ['景元', 1204]
};
function effectImproved(name,base,result){
  if(['长路终有归途','勿忘她的火焰'].includes(name)&&base.rows.some(x=>x.superBreak!==undefined)){
    return result.rows.every((row,i)=>row.superBreak===undefined?row.expected===row.baseline:
      row.expected>row.baseline && row.superBreak>base.rows[i].superBreak);
  }
  if(base.hpOnly && ['永远的迷境饭','镂月裁云之意','齐颂'].includes(name)) {
    return !!result.harmony?.length && result.notes.some(s=>s.includes('攻击力增益不计入伤害')) &&
      result.rows.every((row,i)=>row.expected===base.rows[i].expected && row.expected===row.baseline);
  }
  if(data[name].path==='欢愉'&&!Object.keys(data[name].values).length){
    const enhanced=result.elation?.some(x=>x.label.startsWith('满月，'))&&['今日好手气','未来，有我们一起','欢迎来到银河城','菇菇嘎嘎历险记'].includes(name);
    return result.elation?.some(row=>row.label.includes('单体期望')||row.label.includes('附伤倍率'))&&result.rows.every(x=>enhanced?x.expected>x.baseline:x.expected===x.baseline);
  }
  if(data[name].utility && !Object.keys(data[name].values).length)return result.coneEffects.length>0 && result.coneEffects.every(x=>Number.isFinite(parseFloat(x.value))) && result.rows.every(x=>x.expected===x.baseline);
  if (data[name].path==='同谐'&&!Object.keys(data[name].values).length)return !!result.harmony?.length;
  if(['戍御','开疆','无处可逃','余生的第一天','朗道的选择','我们是地火'].includes(name))return parseFloat(result.coneEffects[0].value)>0;
  if(name==='琥珀'||name==='制胜的瞬间'){
    if(result.dragon||result.matrix)return result.def>base.def && result.coneEffects.some(e=>e.label.includes('防御力')) && result.rows.every(r=>r.expected===r.baseline);
    return result.shield.value>base.shield.value;
  }
  if(name==='记忆的质料'||name==='宇宙市场趋势')return Number(result.coneEffects[0].value)>0;
  return result.rows.some(x=>x.expected>x.baseline);
}
function actor(cone, affix = 1) {
  const [name, id] = cone==='当第一声「阿哈」响起'?['星神★阿哈',1511]:cone==='献给明日的色彩'?['真珠',1503]:cone==='欢愉满溢祝福'?['星·欢愉',8010]:cone==='回到大地的飞行'?['花火',1306]:cone==='梦应归于何处'?['流萤',1310]:cone==='这就是我啦！'?['砂金',1304]:(data[cone].values.dot||data[cone].values.dotAmp) ? ['卡芙卡', 1005] : data[cone].path==='巡猎'&&['向着地平线的终点','烦恼着，幸福着','我将，巡征追猎'].includes(cone)?['飞霄',1220]: paths[data[cone].path];
  return {
    name,
    id,
    level: 80,
    weapon: { name: cone, affix },
    fireModules:cone==="梦应归于何处"?{armor:true}:undefined,
    combat: { def: 4000, defBase:1000,break_dmg:3.6, hpBase: 2200, hp: 5000, atkBase: 1000, atk: 2300, crit_rate: 0.5, crit_dmg: 1.2, spdBase: 115, spd: 138 },
    talent: { a: 5, e: 10, q: 10 },
    elationLevel:10, musicianSkill:6,musicianTalent:6,passiveLevel: 10
  };
}
test('所有战斗光锥的五档叠影保留同状态面板基准，不改写展示柜', () => {
  assert.equal(Object.keys(data).length, 157);
  for (const key of Object.keys(data)) {
    let last = 0;
    for (let rank = 1; rank <= 5; rank++) {
      const a = actor(key, rank),
        copy = structuredClone(a);
      const base = damage('sr', a),
        result = damage('sr', a, '光锥');
      assert.ok(result.rows, key + ': ' + result);
      assert.deepEqual(
        result.rows.map(x => x.baseline),
        base.rows.map(x => x.expected),
        key
      );
      assert.ok(
        effectImproved(key,base,result),
        key
      );
      const total = result.rows.reduce((sum, row) => sum + row.expected, 0);
      assert.ok(total >= last, key);
      last = total;
      assert.deepEqual(a, copy);
    }
  }
});
test('攻击力按基础值，暴击率封顶，目标易伤独立计算', () => {
  const a = actor('星海巡航');
  a.combat.crit_rate = 0.98;
  const report = damage('sr', a, '光锥');
  assert.equal(report.atk, 2500);
  assert.equal(report.crit, 1);
  const b = actor('雨一直下');
  b.combat.quantum_dmg = 0.5;
  const hit = damage('sr', b, '光锥').rows[0];
  assert.equal(hit.hitRate, 0.62);
  assert.equal(hit.bonus, 0.5);
  assert.equal(hit.normal, Math.round(((2300 * hit.ratio) / 100) * 1.5 * 0.5 * 1.12));
});
test('限定技能和速度阈值，叠加再现不重复计层', () => {
  const basic = damage('sr', actor('点个关注吧！'), '光锥');
  assert.deepEqual(
    basic.rows.map(r => r.bonus),
    [0.48, 0.48, 0]
  );
  const a = actor('于夜色中');
  for (const [spd, n] of [
    [109.99, 0],
    [110, 1],
    [160, 6],
    [198, 6]
  ]) {
    a.combat.spd = spd;
    const report = damage('sr', a, '光锥');
    assert.equal(report.rows[1].bonus, n * 0.06);
    assert.equal(report.rows[2].bonus, 0);
    assert.equal(report.rows[2].normal, damage('sr', a).rows[2].normal);
  }
  assert.deepEqual(damage('sr', a, '再现加速光锥').rows, damage('sr', a, '再现加速').rows);
  assert.equal(miaoRouteRules.profileDetail.exec('/星铁希儿再现加速光锥伤害')?.groups.stance, '再现加速光锥');
});
test('条件不足时返回文字说明', () => {
  const a = actor('星海巡航');
  delete a.combat.atkBase;
  assert.match(damage('sr', a, '光锥'), /基础攻击力/);
  a.weapon.name = '智库';
  assert.match(damage('sr', a, '光锥'), /适配/);
  assert.match(damage('gs', a, '光锥'), /仅支持星铁/);
  assert.match(damage('sr', actor('论剑', 6), '光锥'), /叠影/);
});

test('神君十段基于未舍入单段，梦身只作用于追击，叠影不重复计入常驻暴伤', () => {
  const a = actor('拂晓之前');
  const d = damage('sr', a, '光锥');
  assert.deepEqual(
    d.rows.map(r => r.bonus),
    [0, 0.18, 0.18, 0.48, 0.48]
  );
  assert.deepEqual(
    d.rows.slice(3).map(r => r.ratio),
    [66, 660]
  );
  assert.equal(d.rows[4].expected, Math.round(2300 * 6.6 * 1.48 * 0.5 * 1.6));
  assert.equal(d.rows[4].baseline, Math.round(2300 * 6.6 * 0.5 * 1.6));
  a.passiveLevel = 1;
  assert.equal(damage('sr', a).rows[3].ratio, 33);
  delete a.passiveLevel;
  assert.equal(damage('sr', a).rows.length, 3);
  a.weapon.name = '「我」的诞生';
  assert.match(damage('sr', a, '光锥'), /天赋等级/);
});
test('黑塔和姬子天赋独立于战技等级，半血追击双增伤不影响其他技能', () => {
  for (const [name, id, ratio] of [
    ['黑塔', 1013, 40],
    ['姬子', 1003, 140]
  ]) {
    const a = { ...actor('「我」的诞生', 5), name, id };
    a.talent.e = 1;
    const rows = damage('sr', a, '光锥').rows;
    assert.equal(rows.length, 4);
    assert.equal(rows.at(-1).ratio, ratio);
    assert.equal(rows.at(-1).bonus, 0.96);
    assert.ok(rows.slice(0, 3).every(r => r.expected === r.baseline));
    if (id === 1003)
      assert.deepEqual(
        rows.map(r => r.slot),
        ['a', 'q', 'e', 't']
      );
  }
});
test('偏偏希望无价逐档判定，防御穿透仅计终结技及追加攻击', () => {
  const a = actor('偏偏希望无价');
  for (const [cd, n] of [
    [1.2, 0],
    [1.39999, 0],
    [1.4, 1],
    [1.6, 2],
    [1.8, 3],
    [2, 4],
    [2.4, 4]
  ]) {
    a.combat.crit_dmg = cd;
    const rows = damage('sr', a, '光锥').rows;
    assert.equal(rows[3].bonus, n * 0.12);
    assert.equal(rows[2].normal, Math.round((2300 * 2) / 1.8));
    assert.equal(rows[3].normal, Math.round((2300 * 0.66 * (1 + n * 0.12)) / 1.8));
    assert.ok(rows.slice(0, 2).every(r => r.expected === r.baseline));
  }
});

test('卡芙卡触电和引爆保留各自技能等级，不受双暴影响', () => {
  const a = actor('猎物的视线');
  const report = damage('sr', a, '光锥');
  assert.deepEqual(
    report.totals.map(t => [t.index, t.expected]),
    [
      [6, Math.round(2300 * 0.5 * (1.6 * 1.6 + 2.175 * 1.24))],
      [7, Math.round(2300 * 0.5 * (0.8 * 1.6 + 2.9 * 1.24))]
    ]
  );
  const dots = report.rows.filter(r => r.dot);
  assert.deepEqual(
    dots.map(x => x.ratio),
    [290, 217.5, 290]
  );
  for (const x of dots) {
    assert.equal(x.hitRate, 0);
    assert.equal(x.critical, null);
    assert.equal(x.normal, x.expected);
    assert.equal(x.expected, Math.round(((2300 * x.ratio) / 100) * 0.5 * 1.24));
    assert.equal(x.baseline, Math.round(((2300 * x.ratio) / 100) * 0.5));
  }
  assert.ok(report.rows.filter(r => !r.dot).every(r => r.expected === r.baseline && r.critical > r.expected));
  a.combat.crit_rate = 1;
  a.combat.crit_dmg = 3;
  assert.deepEqual(
    damage('sr', a, '光锥').rows.filter(r => r.dot),
    dots
  );
  a.talent.e = 1;
  const changed = damage('sr', a, '光锥').rows.filter(r => r.dot);
  assert.equal(changed[0].ratio, 290);
  assert.ok(changed[1].ratio < 217.5);
  assert.equal(changed[2].ratio, 290);
  a.talent.q = 0;
  assert.match(damage('sr', a, '光锥'), /暂无适配/);
  assert.equal(
    damage('sr', a).rows.some(r => r.dot),
    false
  );
});
test('桑博风化叠层和桂乃芬灼烧引爆只引用自身持续效果', () => {
  const s = { ...actor('孤独的疗愈'), name: '桑博', id: 1108 };
  const g = { ...actor('猎物的视线'), name: '桂乃芬', id: 1210 };
  assert.deepEqual(
    damage('sr', s, '光锥')
      .rows.filter(r => r.dot)
      .map(r => r.ratio),
    [52, 260]
  );
  const fire = damage('sr', g, '光锥').rows.filter(r => r.dot);
  assert.deepEqual(
    fire.map(r => r.ratio),
    [218.208, 200.75136]
  );
  g.talent.q = 0;
  assert.equal(damage('sr', g, '光锥').rows.filter(r => r.dot).length, 1);
  delete s.passiveLevel;
  assert.equal(
    damage('sr', s).rows.some(r => r.dot),
    false
  );
});

test('驭空使用虚数技能倍率，展示柜姓名与彦卿编号冲突时拒绝套表', () => {
  const a = actor('齐颂');
  a.combat.imaginary_dmg = 0.3;
  const d = damage('sr', a, '光锥');
  assert.deepEqual(
    d.rows.map(r => r.title),
    ['流镝', '贯云饮羽']
  );
  assert.equal(d.rows[1].ratio, 380);
  assert.equal(d.rows[1].bonus, 0.3);
  assert.match(damage('sr', { ...a, id: 1209 }, '光锥'), /不匹配/);
  assert.match(damage('gs', a), /不匹配/);
});

test('桑博易伤按终结技取级，仅作用于风化，与光锥易伤相加', () => {
  const s = { ...actor('雨一直下'), id: 1108, name: '桑博' };
  const base = damage('sr', s, '光锥');
  for (const [lv, amp] of [
    [1, 0.2],
    [7, 0.2625],
    [10, 0.3],
    [15, 0.35]
  ]) {
    s.talent.q = lv;
    const r = damage('sr', s, '终结技后光锥');
    assert.equal(r.rows[0].expected, base.rows[0].expected);
    const dots = r.rows.filter(x => x.dot);
    assert.equal(dots.length, 2);
    for (const x of dots) {
      assert.equal(x.vulnerability, amp + 0.12);
      assert.equal(x.baseline, Math.round(((2300 * x.ratio) / 100) * 0.5 * (1 + amp)));
      assert.equal(x.expected, Math.round(((2300 * x.ratio) / 100) * 0.5 * (1 + amp + 0.12)));
    }
  }
  s.talent.q = 0;
  assert.match(damage('sr', s, '终结技后'), /终结技等级/);
  assert.match(damage('sr', s, '吞火1层'), /不支持/);
});
test('吞火作用于直伤和引爆，星魂6解锁第四层，保留同状态基准', () => {
  const g = { ...actor('猎物的视线'), id: 1210, name: '桂乃芬', cons: 5 };
  assert.match(damage('sr', g, '吞火4层光锥'), /星魂 6/);
  g.cons = 6;
  for (const n of [1, 2, 3, 4]) {
    const state = '吞火' + n + '层';
    const r = damage('sr', g, state + '光锥');
    assert.deepEqual(
      r.rows.map(x => x.baseline),
      damage('sr', g, state).rows.map(x => x.expected)
    );
    assert.ok(r.rows.every(x => x.vulnerability === (n * 7) / 100));
    assert.equal(r.totals[0].expected, Math.round(2300 * 0.5 * (1.2 * 1.6 + 2.18208 * 0.92 * 1.24) * (1 + (n * 7) / 100)));
    assert.equal(miaoRouteRules.profileDetail.exec('/星铁桂乃芬' + state + '光锥伤害5 100000003').groups.stance, state + '光锥');
  }
  g.passiveLevel = 1;
  assert.equal(damage('sr', g, '吞火3层').rows[0].vulnerability, 0.12);
  delete g.passiveLevel;
  assert.match(damage('sr', g, '吞火1层'), /天赋等级/);
  assert.ok(!miaoRouteRules.profileDetail.test('/星铁桂乃芬吞火5层伤害'));
});

test('克拉拉反击和标记分列，鼹鼠党只计造成伤害的技能，物理增伤计入面板', () => {
  const clara = actor('鼹鼠党欢迎你');
  clara.combat.physical_dmg = 0.3;
  const r = damage('sr', clara, '光锥');
  assert.deepEqual(
    r.rows.map(x => x.slot),
    ['a', 'e', 'e', 't']
  );
  assert.ok(r.notes.join('').includes('生效 2 层'));
  const per = data['鼹鼠党欢迎你'].values.atk[0] / 100;
  assert.equal(r.rows[3].expected, Math.round((2300 + 1000 * per * 2) * 1.6 * 1.3 * 0.5 * 1.6));
  const arlan = { ...clara, id: 1008, name: '阿兰' };
  assert.ok(damage('sr', arlan, '光锥').notes.join('').includes('生效 3 层'));
  assert.equal(damage('sr', { ...clara, passiveLevel: undefined }, '光锥').rows.length, 3);
});
test('雪衣追加攻击取单段和三段集火，缺少天赋或命途错误不模拟火舞', () => {
  const x = { ...actor('落日时起舞'), name: '雪衣', id: 1214 };
  const r = damage('sr', x, '光锥');
  assert.deepEqual(
    r.rows.map(x => x.bonus),
    [0, 0, 0, 0.72, 0.72, 0, 0.6]
  );
  assert.equal(r.rows[4].ratio, r.rows[3].ratio * 3);
  assert.match(damage('sr', { ...x, passiveLevel: 0 }, '光锥'), /追击/);
  assert.match(damage('sr', { ...x, name: '阿兰', id: 1008 }, '光锥'), /追击/);
  assert.match(damage('sr', { ...x, name: '三月七', id: 1001 }, '光锥'), /追击|适配/);
});
test('月蚀的下一次攻击无视防御不作用于灼烧，烈阳的通用增益覆盖灼烧', () => {
  const hook = name => damage('sr', { ...actor(name), name: '虎克', id: 1109 }, '光锥').rows;
  const moon = hook('此身为剑');
  assert.deepEqual(
    moon.map(x => x.bonus),
    [0.42, 0.42, 0.42, 0]
  );
  assert.equal(moon[0].effectiveDefense, 100 / (100 + 100 * 0.88));
  assert.equal(moon[3].effectiveDefense, 0.5);
  assert.equal(moon[3].expected, moon[3].baseline);
  assert.equal(moon[3].critical, null);
  const sun = hook('黎明恰如此燃烧');
  assert.ok(sun.every(x => x.effectiveDefense > 0.5 && x.bonus === 0.6));
  assert.ok(hook('汪！散步时间！').every(x => x.bonus === 0.16));
  assert.deepEqual(
    hook('天倾').map(x => x.bonus),
    [0.2, 0.2, 0, 0]
  );
});
test('三月七区分存护和巡猎，彦卿追加取天赋，丰饶只展示伤害技能', () => {
  const march = { ...actor('两个人的演唱会'), name: '三月七 (冰)', id: 1001 };
  assert.deepEqual(
    damage('sr', march, '光锥').rows.map(x => x.slot),
    ['a', 'q', 't']
  );
  assert.match(damage('sr', { ...march, name: '三月七 (虚数)' }, '光锥'), /不匹配/);
  const yan = { ...actor('论剑'), name: '彦卿', id: 1209, passiveLevel: 1 };
  assert.equal(damage('sr', yan, '光锥').rows.at(-1).ratio, 25);
  const heal = actor('直到明天的明天');
  assert.deepEqual(
    damage('sr', heal, '光锥').rows.map(x => x.slot),
    ['a', 'q']
  );
  assert.deepEqual(
    damage('sr', { ...heal, name: '娜塔莎', id: 1105 }, '光锥').rows.map(x => x.slot),
    ['a']
  );
});

test('同命途全组合覆盖，明确限定缺少相应技能的情形', async () => {
  const { tables } = await import('../lib/model/miao/damageTables.js');
  const { loadSrCharacter } = await import('../lib/model/miao/srData.js');
  const unsupported = new Set([
    ...['绯英','砂金•戏浪','银狼LV.999'].flatMap(hero=>['献给明日的色彩','当第一声「阿哈」响起','欢愉满溢祝福','花花世界迷人眼'].map(n=>hero+'/'+n)),
    '三月七 (虚数)/于那终点再见',
    '开拓者 (物理)/落日时起舞',
    '开拓者 (物理)/梦应归于何处',
    '波提欧/于那终点再见',
    ...['艾丝妲','知更鸟'].map(n=>n+'/回到大地的飞行'),
    ...['艾丝妲','知更鸟','寒鸦','阮•梅','开拓者 (同谐)'].map(n=>n+'/金血铭刻的时代'),
    '阮•梅/回到大地的飞行',
    ...['丹恒','希儿','素裳','波提欧','三月七 (虚数)'].flatMap(hero=>['向着地平线的终点','烦恼着，幸福着','我将，巡征追猎'].map(cone=>hero+'/'+cone)),
    '托帕&账账/我将，巡征追猎',
    ...['阿兰','克拉拉','虎克','刃','镜流','雪衣','云璃','米沙'].map(name=>name+'/梦应归于何处'),
    ...['娜塔莎','玲可','白露','藿藿'].map(hero=>hero+'/唯有香如故'),
    ...['风堇','遐蝶','阿格莱雅','长夜月','昔涟'].map(n=>n+'/飞向粉色的明天'),
    ...['风堇','遐蝶','阿格莱雅','长夜月'].map(n=>n+'/胜利只在朝夕间'),
    ...['星神★阿哈','真珠','开拓者 (欢愉)'].map(n=>n+'/花花世界迷人眼'),
    ...['火花','爻光','真珠','开拓者 (欢愉)'].map(n=>n+'/当第一声「阿哈」响起'),
    ...['火花','爻光','星神★阿哈','开拓者 (欢愉)'].map(n=>n+'/献给明日的色彩'),
    ...['火花','爻光'].map(n=>n+'/欢愉满溢祝福'),
    '爻光/花花世界迷人眼',
    '开拓者 (同谐)/回到大地的飞行',
    ...['赛飞儿','大丽花','忘归人','佩拉','黄泉','千冶•刃'].flatMap(hero=>['孤独的疗愈','海洋为何而歌','猎物的视线'].map(cone=>hero+'/'+cone)),
    '缇宝/回到大地的飞行',
    '驭空/回到大地的飞行',
    ...['万敌','白厄','丹恒•饮月','Saber','吉尔伽美什'].map(n=>n+'/梦应归于何处'),
    ...['万敌','白厄','丹恒•饮月','Saber'].map(n=>n+'/落日时起舞'),
    ...['比阳光更明亮的','没有回报的加冕','鼹鼠党欢迎你'].map(n=>'万敌/'+n),
    ...['大黑塔','银枝','那刻夏','姬子•启行','乱破'].map(n=>n+'/「我」的诞生'),
    ...['智库','别让世界静下来','片刻，留在眼底','氤氲麦香的梦','偏偏希望无价'].map(n=>'乱破/'+n),
    '知更鸟•晴歌/飞向粉色的明天','知更鸟•晴歌/胜利只在朝夕间',
    '千冶•刃/重塑时光之忆',
    '杰帕德/这就是我啦！',
    '流萤/落日时起舞',
    '瓦尔特/海洋为何而歌',
    '银狼/海洋为何而歌',
    '瓦尔特/猎物的视线',
    '瓦尔特/孤独的疗愈',
    '银狼/孤独的疗愈',
    '银狼/猎物的视线',
    '青雀/「我」的诞生',
    '希露瓦/「我」的诞生',
    '米沙/落日时起舞',
    '阿兰/落日时起舞',
    '镜流/落日时起舞',
    '虎克/落日时起舞'
  ]);
  for (const [id, t] of Object.entries(tables)) {
    if (!t.character) continue;
    const path = t.joy?'欢愉':loadSrCharacter(t.character).path;
    for (const [name, c] of Object.entries(data)) {
      if (c.path !== path) continue;
      const key = t.character + '/' + name;
      for (let affix = 1; affix <= 5; affix++) {
        const a = { ...actor(name, affix), id: Number(id), name: t.character };
        const base = damage('sr', a);
        const result = damage('sr', a, '光锥');
        if (unsupported.has(key)) {
          assert.match(result, /适配|追击/, key);
          continue;
        }
        assert.ok(result.rows, key);
        assert.deepEqual(
          result.rows.map(r => r.baseline),
          base.rows.map(r => r.expected),
          key
        );
        assert.ok(
          effectImproved(name,base,result),
          key
        );
      }
    }
  }
});

test('本地存护和毁灭光锥目录均有同命途对应的模拟',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../src/assets/sr/cones.json',import.meta.url)));
 for(const [path,count] of [['存护',16],['毁灭',23]]){
   const rows=catalog.filter(x=>x.path===path);
   assert.equal(rows.length,count);
   for(const c of rows)assert.equal(data[c.name]?.path,path,c.name);
 }
});
