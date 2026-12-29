import { cache } from './wiki.mjs';
import { writeFile } from 'node:fs/promises';
// 参考图库两张抽卡图实际为 HTML。
for (const [id, name] of [
  [11422, 'Sword_Kasabouzu'],
  [14512, 'Catalyst_Alaya']
]) {
  const response = await fetch('https://gi.yatta.moe/assets/UI/UI_Gacha_EquipIcon_' + name + '.png', { redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!response.ok || !response.headers.get('content-type')?.includes('image/png')) throw Error('缺少武器图 ' + id);
  await writeFile(cache + '/' + id + '.png', Buffer.from(await response.arrayBuffer()));
}
