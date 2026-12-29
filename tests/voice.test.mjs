import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVoices, voice } from '../lib/model/miao/voice.js';
const base = 'https://uploadstatic.mihoyo.com/ys-obc/';
test('语音按标题和出现顺序对齐，拒绝第三方链接', () => {
  const attr = [
    {
      name_: '日语',
      items: [
        { name: '再见', audio: base + '3.mp3' },
        { name: '闲聊', audio: base + '1.mp3' },
        { name: '闲聊', audio: base + '2.mp3' }
      ]
    },
    { name_: '汉语', items: [{ name: '闲聊', audio: 'https://example.com/s.mp3' }, { name: '闲聊' }, { name: '再见' }] }
  ];
  const text = 'data-data="' + encodeURIComponent(JSON.stringify({ partKey: 'voiceTab', data: { attr } })) + '"';
  const { rows } = parseVoices('gs', { contents: [{ text }] });
  assert.deepEqual(
    rows.map(x => x.links),
    [1, 2, 3].map(n => ({ 日: base + n + '.mp3' }))
  );
});
test('星铁分页保留原序号，支持三位编号与缺少配音', async () => {
  const table = Array.from({ length: 101 }, (_, i) => ({ name: '闲聊' + i, content: '问候' }));
  const data = JSON.stringify({ list: [{ tabName: '中文', table }] });
  const source = async () => parseVoices('sr', { rpg_new_tmp_content: { modules: [{ components: [{ componentId: 'role_voice', data }] }] } });
  assert.equal((await voice('/星铁希儿语音列表 问候 第2页', source)).rows[0].index, 7);
  const report = await voice('/希儿英文语音 101', source);
  assert.equal(report.selected.index, 101);
  assert.deepEqual(report.selected.links, {});
  assert.match(await voice('/希儿语音列表 第18页', source), /17 页/);
  assert.match(await voice('/胡桃语音 0', source), /没有匹配/);
});
