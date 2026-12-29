import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulation, enhance, describe, slots, simulate } from '../lib/model/miao/simulator.js';
test('五个部位的主副属性互斥，三词条补齐，四词条直接强化并封顶', () => {
  for (const slot of slots) {
    for (let seed = 0; seed < 100; seed++) {
      let n = seed;
      const random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
      const start = createSimulation('绝缘之旗印', { name: '样例', slot, icon: '' }, random);
      assert.ok([3, 4].includes(start.initial));
      const step = enhance(start, false, random);
      assert.equal(describe(step).art.level, 4);
      assert.equal(new Set(step.rolls.map(x => x.key)).size, 4);
      const end = enhance(step, true, random);
      const view = describe(end);
      assert.equal(view.art.level, 20);
      assert.equal(view.history.length, 5);
      assert.equal(view.art.subStats.length, 4);
      assert.ok(!view.art.subStats.some(x => x.key === view.art.mainKey));
      assert.ok(Number.isFinite(view.weighted));
      assert.deepEqual(enhance(end, true), end);
      assert.equal(describe(start).art.level, 0);
    }
  }
});
test('模拟独立存储，并发强化只写入一次', async t => {
  const old = globalThis.ioRedis;
  t.after(() => {
    globalThis.ioRedis = old;
  });
  const map = new Map();
  const start = createSimulation('绝缘之旗印', { name: '明威之镡', slot: '生之花', icon: '' }, () => 0.5);
  map.set('data:alemonjs-miao:simulation:artifact:a', JSON.stringify(start));
  globalThis.ioRedis = {
    get: async k => map.get(k),
    eval: async (script, count, key, prev, next) => {
      assert.equal(count, 1);
      assert.ok(key.includes(':simulation:artifact:'));
      if (map.get(key) !== prev) return 0;
      map.set(key, next);
      return 1;
    }
  };
  assert.match(await simulate('/喵喵查看上次圣遗物', 'b'), /还没有/);
  const results = await Promise.all([simulate('/喵喵强化圣遗物', 'a'), simulate('/喵喵强化圣遗物', 'a')]);
  assert.equal(results.filter(x => typeof x === 'string').length, 1);
  assert.equal((await simulate('/喵喵查看上次圣遗物', 'a')).art.level, 4);
  assert.equal((await simulate('/喵喵一键强化圣遗物', 'a')).art.level, 20);
  assert.equal(map.size, 1);
});

test('双暴分只使用副词条显示值', () => {
  const state = createSimulation('测试', { name: '样例', slot: '理之冠', icon: '' }, () => 0.5);
  state.rolls = [
    { key: '暴击率%', amount: 389 },
    { key: '暴击伤害%', amount: 777 },
    { key: '攻击力', amount: 1945 }
  ];
  assert.equal(describe(state).cv.toFixed(1), '15.6');
});

test('副本对应两套掉落，副本别名不改变指定套装的旧指令', async () => {
  const { domains, findDomain, domainList } = await import('../lib/model/miao/domains.js');
  assert.equal(domains.length, 24);
  assert.deepEqual(findDomain('遥天', true).sets, ['遥天奉翠华引', '肇史之遗']);
  assert.equal(findDomain('遥天'), undefined);
  assert.equal(domainList('第99页').page,4);
  const aliases = new Set();
  for (const d of domains) {
    assert.equal(new Set(d.sets).size, 2);
    for (const a of [d.name, ...d.aliases, ...d.sets]) {
      assert.ok(!aliases.has(a), a);
      aliases.add(a);
      assert.equal(findDomain(a, true), d);
    }
  }
  assert.equal(findDomain('绝缘'), undefined);
  assert.deepEqual(findDomain('绝缘', true).sets, ['绝缘之旗印', '追忆之注连']);
  assert.equal(findDomain('火本').name, '无妄引咎密宫');
  assert.equal(findDomain('绝缘之旗印'), undefined);
  assert.equal(findDomain('无效副本', true), undefined);
  assert.deepEqual(
    [1, 2, 3, 4].flatMap(i => domainList('第' + i + '页').items),
    domains
  );
});
