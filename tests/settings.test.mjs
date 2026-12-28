import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { release } from '../lib/model/miao/release.js';
import { readRankConfig } from '../lib/model/miao/profileRank.js';
import { settingsGroups } from '../lib/img/views/AdminSettingsCard.js';

test('版本卡和当前安装包保持一致', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const k of ['name', 'version', 'author']) assert.equal(release[k], pkg[k]);
});

test('群排行设置只读本群，区分未配置、已关闭、私聊和不可用', async t => {
  const previous = globalThis.ioRedis;
  t.after(() => {
    globalThis.ioRedis = previous;
  });
  const values = new Map([
    ['data:alemonjs-miao:rank:alpha:cfg', JSON.stringify({ status: 1, number: 23 })],
    ['data:alemonjs-miao:rank:bad:cfg', '{}']
  ]);
  globalThis.ioRedis = { get: async key => values.get(key) ?? null };
  const display = (inGroup, rank) =>
    settingsGroups({ type: 'rank', inGroup, rank })[0]
      .items.slice(0, 2)
      .map(x => x[2]);
  assert.deepEqual(display(true, await readRankConfig('alpha')), ['已关闭', '前 23 名']);
  assert.deepEqual(display(true, await readRankConfig('beta')), ['已开启', '前 15 名']);
  assert.deepEqual(display(false), ['群内查看', '群内查看']);
  assert.deepEqual(display(true), ['暂不可用', '暂不可用']);
  await assert.rejects(readRankConfig('bad'));
});
