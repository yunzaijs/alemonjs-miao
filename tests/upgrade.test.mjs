import assert from 'node:assert/strict';
import test from 'node:test';
import { exportArchive, parseArchive } from '../lib/model/miao/gachaArchive.js';
import { talentReport } from '../lib/model/miao/talents.js';
import { miaoRouteRules as rules } from '../lib/constants/mihoyo.js';

test('原神星铁分卷导出按 UID 复读，不传播授权和无关字段', () => {
  const uid = '100000001';
  for (const [game, name, type, pool] of [
    ['gs', '原神', 400, 301],
    ['sr', '星铁', 11, 11]
  ]) {
    assert.ok(rules.gachaSync.test('/' + name + '导出抽卡记录'));
    const row = { name: '琴', itemId: '10000003', time: '2026-12-01 12:00:00', itemType: '角色', rankType: 5, gachaType: type, authkey: 'not-in-file' };
    const list = Array.from({ length: 2001 }, (_, i) => ({ ...row, id: String(10000000000000000000n + BigInt(i)) }));
    const files = exportArchive({ [pool]: list }, game, uid, [pool], '1.0.0');
    assert.equal(files.length, 2);
    const restored = files.flatMap(f => {
      assert.equal(f.json.includes('not-in-file'), false);
      assert.equal(JSON.parse(f.json).info.version, 'v4.0');
      assert.equal(typeof parseArchive(f.json, game, '200000002', [pool]), 'string');
      return parseArchive(f.json, game, uid, [pool])[pool];
    });
    assert.deepEqual(
      restored.map(r => r.id),
      list.map(r => r.id)
    );
    assert.equal(restored[0].itemId, row.itemId);
    const old = exportArchive({ [pool]: [{ ...list[0], itemId: undefined }] }, game, uid, [pool], '1')[0];
    assert.equal(parseArchive(old.json, game, uid, [pool])[pool][0].gachaType, type);
    assert.throws(() => exportArchive({ [pool]: [{ ...list[0], name: 'authkey=bad' }] }, game, uid, [pool], '1'));
  }
});
test('天赋分布按已知技能计数，缺失不冒充零级，过滤被动与非当日角色', () => {
  for (const suffix of ['', '今日', '明日']) assert.ok(rules.personalMaterials.test('/喵喵' + suffix + '天赋分布 第2页'));
  const roster = [
    { name: '未知角色', id: 1 },
    { name: '胡桃', id: 2 },
    { name: '琴', id: 3 }
  ];
  const details = [{ base: { id: 2 }, skills: [{ skill_type: 2, level: 1 }, ...[6, 8, 10].map(level => ({ skill_type: 1, level }))] }];
  const report = talentReport(roster, details, undefined, 2);
  assert.deepEqual(report.distribution, [1, 1, 1]);
  assert.equal(report.missing, 2);
  assert.equal(report.items[0].name, '胡桃');
  assert.equal(report.page, 1);
  assert.ok(report.items[0].book);
  const schedule = { domains: [{ books: [{ name: report.items[0].book }] }] };
  assert.equal(talentReport(roster, details, schedule, 1).total, 1);
});
test('来源诊断不泄漏 URL 或 UID，清理限定拥有者，下一次取新数据', async () => {
  const { loadPublic, clearOwnedPanels, panelDiagnostics } = await import('../lib/model/miao/profileCache.js');
  let n = 0;
  const read = () =>
    loadPublic(
      '800000010',
      'gs',
      undefined,
      undefined,
      'https://private.test/?s=secret',
      async () => {
        n++;
        return { avatars: [{ name: '琴' }], ttl: 60 };
      },
      { owner: 'owner', view: true }
    );
  await read();
  assert.equal(clearOwnedPanels('other'), 0);
  await read();
  assert.equal(n, 1);
  assert.equal(clearOwnedPanels('owner'), 1);
  await read();
  assert.equal(n, 2);
  assert.doesNotMatch(panelDiagnostics().join(''), /800000010|private|secret/);
  for (const command of ['/喵喵清除原神面板缓存', '/喵喵清除星铁面板缓存', '/喵喵面板诊断']) assert.ok(rules.admin.test(command));
});
test('预检只读，不连接外部接口或改动本地档案', async t => {
  const { queryGacha } = await import('../lib/model/miao/gachaLog.js');
  const previous = globalThis.ioRedis;
  t.after(() => {
    globalThis.ioRedis = previous;
  });
  globalThis.ioRedis = { mget: async () => [null, null] };
  t.mock.method(globalThis, 'fetch', () => assert.fail('不应请求网络'));
  const uid = '100000001';
  const row = { id: '999999', gacha_type: '301', time: '2026-01-01 00:00:00', item_type: '角色', rank_type: '5', name: '琴' };
  const result = await queryGacha('test', uid, 'gs', undefined, undefined, { preview: true, archive: JSON.stringify({ uid, list: [row, row] }) });
  assert.deepEqual(result.pools, {});
  assert.equal(result.receipt.find(r => r.received).added, 1);
  for (const cmd of ['全量同步抽卡记录', '抽卡导入帮助电脑', '校验抽卡记录 {}']) assert.ok(rules.gachaSync.test('/原神' + cmd));
});
test('剧诗每月规则区分元素、特邀和开幕，保留不足等级角色提示', async () => {
  const { theaterStage, eligibleActors } = await import('../lib/model/miao/theaterStage.js');
  const stage = theaterStage('202612');
  const actors = eligibleActors(stage, [
    { id: 1, element: 'Pyro', level: 80 },
    { id: 2, element: 'Anemo', level: 90 },
    { id: 10000104, element: 'Anemo', level: 68 },
    { id: 10000096, element: '', level: 90 }
  ]);
  assert.equal(actors.total, 3);
  assert.equal(actors.ready, 2);
  assert.deepEqual(
    actors.items.map(r => r.reason),
    ['开幕', '元素', '特邀']
  );
  assert.equal(actors.allowed, '火 · 水 · 岩');
  assert.ok(rules.theaterStage.test('/原神202612剧诗阵容分析 第2页'));
});

test('私聊存档附件限制来源、体积和格式，兼容 UTF-8 BOM', async t => {
  const { readArchiveFile } = await import('../lib/model/miao/attachment.js');
  const file = { Type: 'file', FileName: 'export.JSON', Url: 'https://cdn.discordapp.com/attachments/file' };
  const fetcher = t.mock.method(globalThis, 'fetch', async (_, o) => {
    assert.equal(o.redirect, 'error');
    return new Response('\uFEFF{"list":[]}');
  });
  for (const bad of [
    [],
    [file, file],
    [{ ...file, FileSize: 2097153 }],
    [{ ...file, Url: 'http://localhost/a' }],
    [{ ...file, Url: 'https://cdn.discordapp.com.invalid/a' }]
  ])
    await assert.rejects(readArchiveFile(bad));
  assert.equal(fetcher.mock.callCount(), 0);
  assert.equal(await readArchiveFile([file]), '{"list":[]}');
  fetcher.mock.mockImplementation(async () => new Response('['.repeat(2097153)));
  await assert.rejects(readArchiveFile([file]));
});

test('模拟与期望共用五星保底，命定值在切换或跨期时归零，连续模拟不会读写抽卡记录', async () => {
  const { simulate, banner } = await import('../lib/model/miao/trialPull.js');
  const b = banner('gs', 'gear', Date.parse('2026-12-29'));
  const first = simulate(b, undefined, '定轨', b.five[0]);
  const miss = simulate(b, { ...first.state, pity: 79 }, '单抽', '', () => 0.95);
  assert.equal(miss.state.fate, true);
  assert.equal(miss.draws[0].star, 5);
  assert.equal(simulate(b, miss.state, '定轨', b.five[1]).state.fate, false);
  assert.equal(simulate({ ...b, key: 'new' }, miss.state, '记录').state.fate, false);
  assert.equal(simulate(b, miss.state, '取消定轨').state.fate, false);
  const hit = simulate(b, miss.state, '单抽', '', () => 0);
  assert.equal(hit.draws[0].name, b.five[0]);
  assert.equal(hit.state.fate, false);
  assert.equal(simulate(b, hit.state, '十连').state.total, 12);
  assert.equal(miss.state.total, 1);
  assert.match('/喵喵星铁模拟光锥十连', rules.trialPull);
});
test('地图单项失效不影响其他区域，有过期与容量上限', async () => {
  const { saveMap, mapEntry, clearMap } = await import('../lib/model/miao/mapCache.js');
  for (let i = 0; i <= 64; i++) saveMap(String(i), Buffer.from('image'), 10);
  assert.equal(mapEntry('0', 11), undefined);
  assert.equal(clearMap('1'), true);
  assert.ok(mapEntry('2', 11));
  assert.equal(mapEntry('2', 10 + 21600000), undefined);
  assert.match('/喵喵确认清理地图缓存 甜甜花', rules.mapManage);
  assert.match('/喵喵养成帮助', rules.growthGuide);
  assert.match('/喵喵重载星铁面板', rules.reload);
  assert.match('/原神胡桃刷新排名第2页', rules.rankList);
});
test('料理数量、模糊菜名和摹本页码', async () => {
  const { cook } = await import('../lib/model/miao/recipe.js');
  assert.equal(cook('甜甜花酿鸡', 3).items[0].num, 6);
  assert.match(cook('甜甜花酿', 1), /完整菜名/);
  assert.match('/喵喵摹本预算 123456789012 第2页', rules.recipe);
  assert.doesNotMatch('/喵喵家具预算 361122 0', rules.recipe);
});
