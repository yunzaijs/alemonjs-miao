import test from 'node:test';
import assert from 'node:assert/strict';
import { clearMap, loadMap, mapEntry } from '../lib/model/miao/mapCache.js';

test('同资源并发合并，错误页和超限响应不替换已有图片，清理后在途请求不能回填', async t => {
  const key = 'https://map.minigg.cn/map/get_map?resource_name=fixture';
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  const image = () => new Response(png, { headers: { 'content-type': 'image/png; charset=binary' } });
  const mock = t.mock.method(globalThis, 'fetch', async () => image());
  t.after(() => clearMap(key));
  const results = await Promise.all(Array.from({ length: 10 }, () => loadMap(key)));
  assert.equal(mock.mock.callCount(), 1);
  assert.ok(results.every(r => r.equals(png)));
  for (const response of [
    new Response('<html>service unavailable</html>', { headers: { 'content-type': 'image/png' } }),
    new Response(png, { headers: { 'content-type': 'image/webp' } }),
    new Response(png, { headers: { 'content-type': 'image/png', 'content-length': '9000000' } }),
    new Response(new Uint8Array(8388609), { headers: { 'content-type': 'image/png' } })
  ]) {
    mock.mock.mockImplementationOnce(async () => response);
    await assert.rejects(loadMap(key));
    assert.deepEqual(mapEntry(key), png);
  }
  let finish;
  mock.mock.mockImplementationOnce(
    () =>
      new Promise(resolve => {
        finish = resolve;
      })
  );
  const delayed = loadMap(key);
  assert.ok(clearMap(key));
  finish(image());
  await delayed;
  assert.equal(mapEntry(key), undefined);
  await loadMap(key);
  assert.deepEqual(mapEntry(key), png);
});
