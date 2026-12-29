import assert from 'node:assert/strict';
import test from 'node:test';
import { inventoryForGrowth } from '../lib/model/miao/growthInventory.js';

test('角色计算排除武器并折算已突破等级，旧版插件和未登录账号仍用本地预算', async () => {
  const d = { game: 'gs', name: '胡桃', promoted: [true, false], from: [80, 60, 6, 6, 6], to: [90, 90, 8, 8, 8] };
  const uid = '180000001';
  let payload;
  const query = async input => {
    payload = input;
    return { status: 'ok', rows: [] };
  };
  assert.equal(await inventoryForGrowth(d, 'me', null, query), undefined);
  assert.equal(await inventoryForGrowth(d, 'me', uid, undefined), undefined);
  assert.equal(await inventoryForGrowth({ ...d, game: 'sr' }, 'me', uid, query), undefined);
  assert.equal(payload, undefined);
  assert.deepEqual(await inventoryForGrowth(d, 'me', uid, query), { status: 'ok', rows: [] });
  assert.deepEqual(payload, { userId: 'me', uid, avatarId: 10000046, from: [81, 6, 6, 6], to: [90, 8, 8, 8] });
  assert.equal(
    (
      await inventoryForGrowth(d, 'me', uid, async () => {
        throw Error('offline');
      })
    ).status,
    'unavailable'
  );
});
