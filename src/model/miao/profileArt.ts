import aliases from '../../assets/artworkAliases.json';
import relicSets from '../../assets/gs/relicSets.json';
import { reportMissing, getArtworkLoader } from '@src/model/miao/artwork.js';
import { artwork } from './materials.js';
import * as mhy from 'alemonjs-mhy';
import { cached, catalog, pieces } from './wiki';
import { reportArt } from './report';
import type { ProfileAvatar } from './enka';

export const slots = { gs: ['生之花', '死之羽', '时之沙', '空之杯', '理之冠'], sr: ['头部', '手部', '躯干', '脚部', '位面球', '连结绳'] };

// Enka 的装备中文名以文本编号传输。仅缓存中文映射，不向字典服务发送 UID。
export function labels() {
  return cached<Record<string, string>>('enka-zh-cn', 7 * 86400000, async () => {
    const response = await fetch('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/loc.json', {
      redirect: 'error',
      signal: AbortSignal.timeout(3500)
    });

    if (!response.ok) {
      throw Error('装备名称未加载');
    }
    const table = (await response.json())?.['zh-cn'];

    if (!table || typeof table !== 'object' || !Object.keys(table).length) {
      throw Error('装备名称表异常');
    }

    return Object.fromEntries(Object.entries(table).filter(([, name]) => typeof name === 'string' && name.length < 80)) as Record<string, string>;
  });
}
function resolveRail(a: NonNullable<ProfileAvatar['artifacts']>[number]) {
  const id = a.setId ?? /(?:^|\/)relic\/(\d+)_\d+\.png$/.exec(a.icon ?? '')?.[1];
  const name = id && (aliases.sets as Record<string, string>)[String(id)];

  return name ? { ...a, setName: name } : a;
}
// UI_RelicIcon 的尾号是游戏内部槽位，展示顺序以 Enka 的 equipType 转换出的 pos 为准。
// 表按套装 ID 存放 [套装名, 花, 羽, 沙, 杯, 冠]，旧面板缓存同样保留了图标路径。
function resolveRelic(a: NonNullable<ProfileAvatar['artifacts']>[number]) {
  const match = /(?:^|\/)UI_RelicIcon_(\d+)_[1-5](?:\.png)?$/.exec(a.icon ?? '');
  const id = match?.[1] ?? String(a.setId ?? '');
  const row = (relicSets as Record<string, string[]>)[id];

  return row?.[a.pos] ? { ...a, setName: row[0], name: row[a.pos] } : a;
}

export async function profileArt(rows: ProfileAvatar[], game: 'gs' | 'sr', gear = true) {
  const sr = game === 'sr';
  const prepare = getArtworkLoader(mhy, '面板');
  const faces = reportArt(
    rows.map(a => (sr && /^(星|穹)·/.test(a.name) ? { ...a, avatar: a.icon } : a)),
    game
  );
  const arts = gear ? rows.flatMap(a => (a.artifacts ?? []).map(sr ? resolveRail : resolveRelic)) : [];
  const weapons = gear ? rows.flatMap(a => (a.weapon ? [a.weapon] : [])) : [];
  const numeric = (s: string) => /^\d+$/.test(String(s));
  const dict = !sr && (arts.some(a => numeric(a.setName)) || weapons.some(w => numeric(w.name))) ? await labels().catch(() => null) : null;
  const label = (s: string) => (numeric(s) ? (dict?.[s] ?? '') : s);
  const images = weapons.map(w => ({ id: w.id, name: label(w.name), icon: '' }));
  const load = async (items: { name: string; icon: string }[], kind?: string) => {
    if (typeof prepare === 'function' && items.length) {
      await prepare(items, kind).catch(() => undefined);
    }
  };
  const weaponTask = load(
    images.filter(i => i.name || i.id),
    sr ? 'lightCone' : 'weapon'
  );
  const localParts = arts.map(a => artwork(game, 'part', label(a.setName), String(a.pos)));

  arts.forEach((a, i) => {
    if (!localParts[i]) {
      reportMissing('面板', game, 'part', (label(a.setName) || a.name || '未知套装') + ' 第' + a.pos + '位', a.setId);
    }
  });
  const setNames = Array.from(
    new Set(
      arts
        .filter((_, i) => !localParts[i])
        .map(a => label(a.setName))
        .filter(Boolean)
    )
  ).slice(0, 12);
  const sets = setNames.length ? await catalog(sr ? 30 : 218).catch(() => []) : [];
  const parts = new Map<string, { name: string; icon: string }>();

  await Promise.all(
    setNames.map(async name => {
      const entry = sets.find(x => x.name === name);

      if (!entry) {
        return;
      }
      const partsList = await pieces(entry.id, sr).catch(() => null);

      for (const item of partsList ?? []) {
        if (item.icon?.startsWith('https://')) {
          parts.set(name + '|' + item.slot, { ...item });
        }
      }
    })
  );
  const partsByItem = arts.map((a, i) => {
    const slot = slots[game][Number(a.pos) - 1] ?? '装备';
    const setName = label(a.setName);
    const part = localParts[i] ? { name: label(a.name) || slot, icon: localParts[i] } : parts.get(setName + '|' + slot);

    return { slot, setName, part };
  });

  await Promise.all([weaponTask, load([...new Set(partsByItem.flatMap(p => (p.part ? [p.part] : [])))])]);
  const local = (src?: string) => (src?.startsWith('data:image/') ? src : '');
  let i = 0,
    j = 0;

  return (await faces).map(a => {
    if (!gear) {
      return { ...a, icon: a.faceImg ?? '' };
    }
    const weapon = a.weapon ? images[i++] : undefined;

    return {
      ...a,
      icon: a.faceImg ?? '',
      weapon: weapon && a.weapon ? { ...a.weapon, name: weapon.name || '武器', icon: local(weapon.icon) } : undefined,
      artifacts: a.artifacts?.map(art => {
        const { part, setName, slot } = partsByItem[j++];

        return { ...art, name: part?.name ?? (label(art.name) || slot), setName, icon: local(part?.icon) };
      })
    };
  });
}
