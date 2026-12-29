import test from 'node:test';
import assert from 'node:assert/strict';
import { guideRequest } from '../lib/model/miao/characterGuide.js';
import { trainingGroups } from '../lib/model/miao/srTraining.js';
import { rawSrCharacter } from '../lib/model/miao/srData.js';
import { materialGap, stockRoleId, remainingTraining } from '../lib/model/miao/materialGap.js';
import { SR_FACE } from '../lib/assets/character/index.js';
test('缺口仅按材料编号核对，零库存、缺字段、溢出和无关项分别处理', () => {
  const items = [
    { id: '110431', amount: 0 },
    { id: '116001', amount: 50 },
    { id: '116002', amount: 100 },
    { id: '116003', amount: -2 },
    { id: '241', amount: 1.5 },
    { id: '9999', amount: 9 }
  ];
  const snapshot = { roleId: 1505, items };
  const d = materialGap('绯英', trainingGroups('绯英', false), snapshot);
  assert.deepEqual([d.known, d.enough, d.lacking, d.unknown], [3, 2, 1, 6]);
  assert.deepEqual(
    d.rows.slice(0, 4).map(x => x.gap),
    [65, 0, 0, undefined]
  );
  const full = materialGap('绯英', trainingGroups('绯英', true), snapshot);
  assert.equal(full.rows[1].gap, 6);
  assert.equal(full.enough, 1);
  assert.equal(materialGap('绯英', trainingGroups('绯英', false), { roleId: 1505, items: [] }), undefined);
  assert.equal(materialGap('绯英', trainingGroups('绯英', false), { roleId: 1503, items }), undefined);
});
test('区分账号主角编号，兼容图鉴合并形态和指令别名', () => {
  for (const name of SR_FACE) {
    assert.ok(Number.isSafeInteger(stockRoleId(name)), name);
    assert.equal(guideRequest('/星铁' + name + '材料缺口').personal, true);
    assert.equal(guideRequest('/星铁' + name + '全行迹缺口').tab, '全行迹材料');
    assert.equal(guideRequest('/星铁' + name + '全行迹材料').personal, false);
  }
  for (const [i, p] of ['毁灭', '存护', '同谐', '记忆', '欢愉'].entries()) {
    assert.equal(stockRoleId('穹·' + p), 8001 + i * 2);
    assert.equal(stockRoleId('星·' + p), 8002 + i * 2);
  }
  assert.equal(guideRequest('/星铁知更鸟·晴歌材料缺口').name, '知更鸟•晴歌');
  assert.equal(guideRequest('/原神胡桃材料缺口'), null);
  assert.equal(guideRequest('/星铁材料背包 绯英'), null);
});

test('手填进度按实际命途验证，一级起算与材料总表逐编号相等',()=>{
  let count=0;
  for(const name of SR_FACE){
    const args='1 1 1 1 1'+({'欢愉':' 1','记忆':' 1 1'}[rawSrCharacter(name).path]||'');
    const request=guideRequest('/星铁'+name+'剩余缺口 '+args);
    assert.equal(request.personal,true);
    assert.equal(request.progress,args);
    assert.equal(request.tab,'养成材料');
    const result=remainingTraining(name,args);
    if(name==='星神★阿哈'){
      assert.match(result,/缺少逐级/);
      continue;
    }
    assert.deepEqual(result.counts,Object.fromEntries(trainingGroups(name,false).flat().map(x=>[x.id,x.num])),name);
    count++;
  }
  assert.equal(count,108);
});
test('突破、特殊技能、等级上下限及已完成状态',()=>{
  assert.equal(remainingTraining('绯英','60 3 4 4 4 4').counts['110431'],55);
  assert.equal(remainingTraining('绯英','60+ 3 4 4 4 4').counts['110431'],35);
  assert.match(remainingTraining('绯英','60 3 4 4 4'),/欢愉技/);
  assert.match(remainingTraining('知更鸟•晴歌','80 6 10 10 10 6'),/忆灵天赋/);
  assert.match(remainingTraining('知更鸟•晴歌','80 6 10 10 10 6 7'),/1～6/);
  assert.match(remainingTraining('绯英','80 6 10 10 10 10'),/均已完成/);
  assert.equal(guideRequest('/原神胡桃剩余缺口'),null);
});

test('晋阶分段与技能分段分别可加，覆盖临界等级和特殊命途',()=>{
 const sum=(a,b)=>{const r={...a};for(const [id,n] of Object.entries(b))r[id]=(r[id]??0)+n;return r};
 for(const name of SR_FACE){
   const cost=args=>remainingTraining(name,args).counts;
   assert.deepEqual(sum(cost('1 到 60'),cost('60 到 80')),cost('1 到 80'),name);
   if(name==='星神★阿哈')continue;
   const extra={'记忆':2,'欢愉':1}[rawSrCharacter(name).path]||0;
   const a='1 1 1 1 1'+' 1'.repeat(extra),b='70+ 4 6 6 6'+' 4'.repeat(extra);
   assert.deepEqual(sum(cost(a+' 到 '+b),cost(b)),cost(a),name);
 }
});
test('指定目标须完整，不能降级或隐式晋阶',()=>{
 const run=args=>remainingTraining('绯英',args);
 assert.deepEqual(run('60至60+').counts,{'110431':20,'116003':6});
 assert.match(run('60+ 到 60'),/不能低于/);
 assert.match(run('60 到 70 到 80'),/相同顺序/);
 assert.match(run('60 到 70 4 6 6 6 4'),/相同顺序/);
 assert.match(run('1 1 1 1 1 1 到 70 6 10 10 10 10'),/已晋阶/);
 assert.match(run('61 到 69'),/没有新增/);
 assert.equal(guideRequest('/星铁绯英剩余缺口 60至60+').progress,'60至60+');
});
