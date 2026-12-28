import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { profileArt } from '../lib/model/miao/profileArt.js';
import { criticalStats } from '../lib/model/miao/profileRank.js';

async function isolated(t) {
  const path = await mkdtemp(join(tmpdir(), 'miao-profile-'));
  const old = process.env.MIAO_WIKI_DIR;
  process.env.MIAO_WIKI_DIR = path;
  t.after(async () => {
    if (old === undefined) delete process.env.MIAO_WIKI_DIR;
    else process.env.MIAO_WIKI_DIR = old;
    await rm(path, { recursive: true, force: true });
  });
}
test('展示柜离线隐藏装备编号，保留部位、原始评分和伤害计算输入', async t => {
  await isolated(t);
  t.mock.method(globalThis, 'fetch', async () => {
    throw Error('offline');
  });
  const row = {
    name: '胡桃',
    weapon: { name: '999', icon: 'https://invalid.test/file' },
    artifacts: [{ name: '777', setName: '666', pos: 3, level: 20, subStats: [] }]
  };
  const [data] = await profileArt([row], 'gs');
  assert.equal(data.artifacts[0].name, '时之沙');
  assert.equal(data.artifacts[0].setName, '');
  assert.equal(data.artifacts[0].level, 20);
  assert.equal(data.weapon.icon, '');
  const [original] = await profileArt([row], 'gs', false);
  assert.deepEqual(original.weapon, row.weapon);
  assert.equal(row.artifacts[0].name, '777');
});
test('原神和星铁百科同编号分开缓存，乱序部件按部位匹配，名称表只拉取一次', async t => {
  await isolated(t);
  let labels = 0,
    details = 0;
  t.mock.method(globalThis, 'fetch', async input => {
    const u = new URL(input);
    if (u.hostname === 'raw.githubusercontent.com') {
      labels++;
      return Response.json({ 'zh-cn': { 123: '魔女套' } });
    }
    const sr = u.searchParams.get('app_sn') === 'sr_wiki';
    const channel = Number(u.searchParams.get('channel_id'));
    if (channel === 218 || channel === 30)
      return Response.json({ retcode: 0, data: { list: [{ id: channel, list: [{ title: sr ? '天才套' : '魔女套', content_id: 888 }] }] } });
    if (u.searchParams.get('content_id') === '888') {
      details++;
      const slot = sr ? '连结绳' : '理之冠',
        name = sr ? '绳子' : '帽子';
      const encoded = encodeURIComponent(
        JSON.stringify([
          { partKey: sr ? 'main' : 'newMain', data: { title: name, content: [{ name: slot, value: name }], image: 'https://uploadstatic.mihoyo.com/icon.png' } }
        ])
      );
      return Response.json({ retcode: 0, data: { content: { contents: [{ text: '<div data-data="' + encoded + '"></div>' }] } } });
    }
    throw Error('offline');
  });
  for (let i = 0; i < 2; i++) {
    for (const sr of [true, false]) {
      const row = {
        name: sr ? '希儿' : '胡桃',
        artifacts: [
          { pos: 1, name: '', setName: sr ? '天才套' : '123' },
          { pos: sr ? 6 : 5, name: '', setName: sr ? '天才套' : '123' }
        ]
      };
      const [data] = await profileArt([row], sr ? 'sr' : 'gs');
      assert.deepEqual(
        data.artifacts.map(a => a.name),
        sr ? ['头部', '绳子'] : ['生之花', '帽子']
      );
    }
  }
  assert.equal(labels, 1);
  assert.equal(details, 2);
});
test('面板与排行榜使用相同双暴字段', () => {
  for (const [rate, damage] of [
    ['crit_rate', 'crit_dmg'],
    ['cpct', 'cdmg']
  ]) {
    assert.equal(
      criticalStats({
        stats: [
          { key: rate, value: '72.1%' },
          { key: damage, value: '216.8%' }
        ]
      }).crit,
      288.9
    );
  }
});
