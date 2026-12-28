import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { archiveQuery, resolveMarks } from '../lib/model/miao/archive.js';
import { plainText, monsterInfo, syncBooks } from '../lib/model/miao/wiki.js';
test('成就重名需按编号，按名称或编号导入去重', () => {
  const list = [
    { id: 101, name: '甲' },
    { id: 102, name: '甲' },
    { id: 103, name: '乙' }
  ];
  assert.deepEqual(resolveMarks(list, '甲，101,乙、103'), { ids: ['101', '103'], missed: ['甲'] });
});
test('敌人图鉴结构化渲染仅用文本字段', () => {
  const payload = encodeURIComponent(
    JSON.stringify([{ tmplKey: 'monster', data: { fields: [{ name: '元素', value: '<p>火</p>' }], material: [{ name: '摩拉' }] } }])
  );
  const info = monsterInfo('<div data-data="' + payload + '"></div>');
  assert.deepEqual(info.fields, [['元素', '火']]);
  assert.equal(info.drops[0].name, '摩拉');
  assert.equal(plainText('<p>甲</p><script>1</script><p>乙</p>'), '甲\n乙');
});
test('离线全文索引、双版正文、页码和用户清单隔离', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'miao-wiki-'));
  const old = globalThis.ioRedis,
    prev = process.env.MIAO_WIKI_DIR;
  process.env.MIAO_WIKI_DIR = dir;
  t.after(async () => {
    globalThis.ioRedis = old;
    if (prev) process.env.MIAO_WIKI_DIR = prev;
    else delete process.env.MIAO_WIKI_DIR;
    await rm(dir, { recursive: true, force: true });
  });
  const db = new Map();
  globalThis.ioRedis = { sadd: async (k, ...ids) => db.set(k, ids), smembers: async k => db.get(k) ?? [], srem: async k => db.delete(k) };
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    requests++;
    const channel = Number(new URL(url).searchParams.get('channel_id'));
    if (channel)
      return Response.json({
        retcode: 0,
        data: {
          list: [
            {
              id: channel,
              list: [
                { content_id: 1, title: '甲' },
                { content_id: 500001, title: '乙' }
              ]
            }
          ]
        }
      });
    if (url.includes('entry_page'))
      return Response.json({ data: { page: { modules: [{ components: [{ data: JSON.stringify({ rich_text: '<p>第二篇关键词</p>' }) }] }] } } });
    return Response.json({ retcode: 0, data: { content: { contents: [{ text: '第一篇关键词' + '风'.repeat(650) }] } } });
  });
  assert.equal((await syncBooks(68)).ok, 2);
  const before = requests;
  assert.equal((await archiveQuery('/原神书籍全文 关键词', 'a')).total, 2);
  assert.equal((await archiveQuery('/原神书籍 甲 第2页', 'a')).page, 2);
  assert.equal(requests, before);
  assert.equal((await archiveQuery('/原神成就标记 甲', 'a')).total, 1);
  assert.equal((await archiveQuery('/原神成就缺项', 'b')).total, 2);
  await assert.rejects(archiveQuery('/原神成就导入 乙,未识别', 'a'), /未修改/);
  assert.equal((await archiveQuery('/原神成就取消 甲', 'a')).total, 2);
});
