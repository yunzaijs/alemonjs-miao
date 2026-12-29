import { readAttachment } from './attachment';
import { randomBytes } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { Playwright } from 'jsxp';
import { SR_FACE } from '@src/assets/character/index.js';
import { GS_CHARACTERS } from './characters.js';
type Scope = { Platform: string; BotId?: string; Target?: { BotId?: string } };
export function coverKey(event: Scope, game: string, name: string) {
  const bot = event.BotId ?? event.Target?.BotId;

  if (!bot || !event.Platform) {
    return '';
  }
  const role =
    game === 'gs' ? Object.values(GS_CHARACTERS).find(r => r.name === name || r.abbr === name)?.name : game === 'sr' && SR_FACE.has(name) ? name : undefined;

  return role ? 'data:alemonjs-miao:panel-cover:' + JSON.stringify([event.Platform, bot, game, role]) : '';
}

export async function attachment(url: string) {
  return validateArt(await readAttachment(url, 5));
}
export async function validateArt(bytes: Buffer, original = false) {
  const type =
    bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
      ? 'png'
      : bytes.subarray(0, 3).toString('hex') === 'ffd8ff'
        ? 'jpeg'
        : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
          ? 'webp'
          : '';

  if (!type) {
    throw Error('需要 PNG、JPEG 或 WebP 图片');
  }
  const renderer = new Playwright();

  try {
    const result = await renderer.withPage('<!doctype html>', undefined, async (page, context) => {
      await context.setOffline(true);

      return page.evaluate(
        async ({ src, original }: { src: string; original: boolean }) => {
          const img = new Image();

          img.src = src;
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error('Invalid image'));
          });
          const w = img.naturalWidth,
            h = img.naturalHeight;

          if (!w || !h || w * h > 16000000) {
            return '';
          }
          if (original) {
            return 'ok';
          }
          const canvas = document.createElement('canvas');

          canvas.width = 960;
          canvas.height = 320;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            return '';
          }
          const ratio = Math.max(960 / w, 320 / h);

          ctx.fillStyle = '#192635';
          ctx.fillRect(0, 0, 960, 320);
          ctx.drawImage(img, (960 - w * ratio) / 2, (320 - h * ratio) / 2, w * ratio, h * ratio);

          return canvas.toDataURL('image/jpeg', 0.86);
        },
        { src: 'data:image/' + type + ';base64,' + bytes.toString('base64'), original }
      );
    });

    if (result === null) {
      throw Error('渲染器不可用');
    }

    if (!result || result.length > 384 * 1024) {
      throw Error('图片过大');
    }

    return original ? type : result;
  } finally {
    await renderer.close();
  }
}
const update = `
local k=KEYS[1]
local op,slot,id,image=unpack(ARGV)
if op=='add' then
 local empty=nil
 for i=1,6 do
  local current=redis.call('hget',k,'id'..i)
  if current and redis.call('hget',k,'pic'..i)==image then return '重复' end
  if not current and not empty then empty=tostring(i) end
 end
 if not empty then return '已满' end
 redis.call('hset',k,'id'..empty,id,'pic'..empty,image)
 redis.call('hsetnx',k,'active',empty)
 return empty
end
if redis.call('hget',k,'id'..slot)~=id then return '已变更' end
if op=='select' then redis.call('hset',k,'active',slot)
elseif op=='delete' then
 redis.call('hdel',k,'id'..slot,'pic'..slot)
 if redis.call('hget',k,'active')==slot then
  redis.call('hdel',k,'active')
  for i=1,6 do
   if redis.call('hexists',k,'id'..i)==1 then redis.call('hset',k,'active',i) break end
  end
 end
end
return slot`;

export async function editCover(key: string, op: 'add' | 'select' | 'delete', slot: string, value: string) {
  if (
    !key ||
    (op === 'add' ? !value.startsWith('data:image/jpeg;base64,') || value.length > 384 * 1024 : !(/^[1-6]$/.test(slot) && /^[a-f0-9]{16}$/.test(value)))
  ) {
    throw Error('无效配图');
  }
  const id = op === 'add' ? randomBytes(8).toString('hex') : value;

  return String(await getIoRedis().eval(update, 1, key, op, slot, id, op === 'add' ? value : ''));
}
export async function covers(key: string) {
  const data = await getIoRedis().hgetall(key);

  return ['1', '2', '3', '4', '5', '6'].flatMap(slot => data['pic' + slot] ? [{ slot, src: data['pic' + slot], active: data.active === slot, id: data['id' + slot] }] : []
  );
}
export async function activeCover(key: string) {
  if (!key) {
    return;
  }
  const src = await getIoRedis().eval(
    "local a=redis.call('hget',KEYS[1],'active'); if a then return redis.call('hget',KEYS[1],'pic'..a) end return false",
    1,
    key
  );

  return typeof src === 'string' && src.startsWith('data:image/jpeg;base64,') ? src : undefined;
}
