import assert from 'node:assert/strict';
import test from 'node:test';
import { downloadSources, defaultMirrors } from '../lib/model/miao/materialMirrors.js';
import { sources } from '../lib/model/miao/materials.js';
import { transferText, materialBubble } from '../lib/response/miao/installMaterials.js';

test('离线和自定义镜像优先，自动测速过滤假响应并去重，最后直连', async t => {
  const [origin] = sources([]);
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    if (url.startsWith(defaultMirrors[2])) return new Response('<html>访问受限</html>');
    if (url.startsWith(defaultMirrors[0])) await new Promise(resolve => setTimeout(resolve, 30));
    return new Response('001e# service=git-upload-pack\n0000 refs/heads/materials-common');
  });
  const custom = 'https://custom.example.org';
  const order = downloadSources(sources([custom]), true, true);
  assert.equal((await order.next()).value, '');
  assert.equal((await order.next()).value, custom + '/' + origin);
  assert.equal(calls.length, 0);
  assert.deepEqual(await Array.fromAsync(order), [defaultMirrors[1] + '/' + origin, defaultMirrors[0] + '/' + origin, origin]);
  assert.deepEqual(await Array.fromAsync(downloadSources(sources([defaultMirrors[0]]), false, true)), [
    defaultMirrors[0] + '/' + origin,
    defaultMirrors[1] + '/' + origin,
    origin
  ]);
  assert.equal(calls.length, 3);
  assert.ok(calls.every(x => x.endsWith('/info/refs?service=git-upload-pack')));
  assert.deepEqual(await Array.fromAsync(downloadSources(sources([]), false, false)), [origin]);
});
test('进度气泡显示实际传输数据与来源，保留状态按钮', () => {
  const text = transferText({ host: 'gh-proxy.org', bytes: 1572864, rate: 524288 });
  assert.equal(text, 'gh-proxy.org · 1.50 MiB · 0.50 MiB/s');
  const [md, group] = materialBubble(text, 'progress').value;
  assert.equal(md.value[0].value, text);
  assert.equal(group.value[0].value[0].options.data, '/喵喵素材');
  assert.match(transferText({ host: 'github.com', bytes: 0, rate: 0 }), /直连/);
});
