import assert from 'node:assert/strict';
import { guideRequest, characterGuide } from '../../lib/model/miao/characterGuide.js';
import { GS_FACE, SR_FACE } from '../../lib/assets/character/index.js';
globalThis.defineChildren = x => x;
const { profileArt } = await import('../../lib/model/miao/profileArt.js');
import { artwork, checkMaterials } from '../../lib/model/miao/materials.js';
import { libraries } from '../../lib/model/miao/artworkKeys.js';
import { getArtworkLoader } from '../../lib/model/miao/artwork.js';
import { prepareGachaArt } from '../../lib/model/miao/gachaLog.js';
import { demand } from './demand.mjs';
import { readFileSync } from 'node:fs';
process.exitCode = 1;
const online = [];
globalThis.fetch = async () => {
  online.push('fetch');
  throw Error('offline');
};
const prepare = getArtworkLoader({ prepareMihoyoIcons: async rows => online.push(...rows.map(r => r.name)) });
for (const k of Object.keys(libraries)) assert.match(await checkMaterials(k), /完整/);
for (const { game, type, name, detail } of demand().values()) assert.ok(artwork(game, type, name, detail), [game, type, name, detail].join('/'));
const snapshot = JSON.parse(readFileSync(new URL('coverage.json', import.meta.url)));
const relics = JSON.parse(readFileSync(new URL('../../src/assets/gs/relicSets.json', import.meta.url)));
const setIds = new Map(Object.entries(relics).map(([id, row]) => [row[0], id]));
let parts = 0;
for (const game of ['gs', 'sr']) {
  const names = game === 'gs' ? GS_FACE : SR_FACE;
  for (const name of names) {
    const request = guideRequest('/' + (game === 'gs' ? '原神' : '星铁') + name + '图鉴');
    assert.ok(request, name);
    const data = await characterGuide(request, prepare, async () => {
      online.push(name);
    });
    assert.ok(data.faceImg?.startsWith('data:image/'), name);
  }
  for (const k of snapshot[game + 'Equip'].keys) {
    const [, type, setName, pos] = k.split('|');
    if (type !== 'part') continue;
    const id = setIds.get(setName);
    const artifact =
      game === 'gs'
        ? { setName: '999999', name: '888888', pos: Number(pos), icon: 'https://enka.network/ui/UI_RelicIcon_' + id + '_' + [0, 4, 2, 5, 1, 3][pos] + '.png' }
        : { setName, pos: Number(pos), name: '' };
    const [card] = await profileArt([{ name: game === 'gs' ? '胡桃' : '希儿', artifacts: [artifact] }], game);
    assert.equal(card.artifacts[0].setName, setName, k);
    if (game === 'gs') assert.equal(card.artifacts[0].name, relics[id][pos], k);
    assert.ok(card.artifacts[0].icon?.startsWith('data:image/'), k);
    parts++;
  }
}
const kinds = { face: 'zzz', buddy: 'buddy', weapon: 'wEngine', artifact: 'disk', item: 'zzzMaterial', monster: 'zzzMonster' };
let zzz = 0;
for (const pack of ['zzzRole', 'zzzEquip', 'zzzItem']) {
  for (const k of snapshot[pack].keys) {
    const [, type, name] = k.split('|');
    const row = name.startsWith('#') ? { id: name.slice(1) } : { name };
    await prepare([row], kinds[type]);
    assert.ok(row.icon?.startsWith('data:image/'), k);
    zzz++;
  }
}
const list = [
  { itemType: '代理人', name: '艾莲' },
  { itemType: '音擎', name: '深海访客' },
  { itemType: '邦布', name: '鲨牙布' }
];
await prepareGachaArt([{ fiveStarList: list }], 'zzz', prepare);
assert.ok(list.every(x => x.faceImg?.startsWith('data:image/')));
assert.ok(artwork('zzz', 'artifact', '啄木鸟电音[1]'));
console.log(
  '图鉴',
  GS_FACE.size + SR_FACE.size,
  '套装部件',
  parts,
  '绝区零基础索引',
  zzz,
  '绝区零抽卡',
  list.length,
  '在线请求',
  online.length,
  online.slice(0, 6)
);
assert.equal(online.length, 0);
process.exitCode = 0;
