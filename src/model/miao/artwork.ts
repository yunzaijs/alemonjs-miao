import { library } from './artworkKeys.js';
import { artwork, installed, sharedMaterials } from './materials.js';
import type { ArtGame } from './artworkKeys.js';
import { catalog } from './wiki.js';

const misses = new Map<string, number>();

export function reportMissing(feature: string, game: ArtGame, type: string, name?: string, id?: string | number) {
  if (sharedMaterials?.reportMissing) {
    return sharedMaterials.reportMissing(feature, game, type, name, id);
  }
  if (!installed(library(game, type))) {
    return;
  }
  const safe = String(name ?? '').trim();
  const code = /^\d{1,7}$/.test(String(id)) ? String(id) : '';
  const title = safe.length <= 48 && !/[:/\\\r\n@]|\d{8}/.test(safe) ? safe : '';

  if (!title && !code) {
    return;
  }
  const key = [feature, game, type, title, code].join('|');
  const now = Date.now();

  if (now - (misses.get(key) ?? 0) < 600000) {
    return;
  }
  if (misses.size >= 256) {
    misses.delete(misses.keys().next().value!);
  }
  misses.set(key, now);
  globalThis.logger?.warn('[miao] 本地素材未命中', { feature, game, type, name: title, id: code });
}
const types: Record<string, [ArtGame, string]> = {
  gs: ['gs', 'face'],
  sr: ['sr', 'face'],
  zzz: ['zzz', 'face'],
  buddy: ['zzz', 'buddy'],
  weapon: ['gs', 'weapon'],
  lightCone: ['sr', 'weapon'],
  wEngine: ['zzz', 'weapon'],
  material: ['gs', 'item'],
  srMaterial: ['sr', 'item'],
  zzzMaterial: ['zzz', 'item'],
  monster: ['gs', 'monster'],
  srMonster: ['sr', 'monster'],
  zzzMonster: ['zzz', 'monster'],
  artifact: ['gs', 'artifact'],
  srArtifact: ['sr', 'artifact'],
  disk: ['zzz', 'artifact']
};

type Row = { setName?: string; pos?: number; name?: string; id?: string | number; icon?: string; full_name_mi18n?: string; name_mi18n?: string; full?: string };
const extra = { wEngine: 45, disk: 46, zzzMaterial: 47, zzzMonster: 65, srMonster: 23, artifact: 218, srArtifact: 30 } as const;

// 使用旧版 Mhy 时由喵喵先查对应目录，避免把未知的分类传给旧版。
export function getArtworkLoader(mhy: object, feature = '素材加载') {
  const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');

  return async (items: Row[], kind?: string) => {
    const route = kind && Object.hasOwn(types, kind) ? types[kind] : undefined;
    const missing: Row[] = [];

    for (const row of items) {
      if (row.icon?.startsWith('data:image/')) {
        continue;
      }
      if (route) {
        const [game, type] = route;

        if (row.setName && row.pos && type === 'artifact') {
          const part = artwork(game, 'part', row.setName, String(row.pos));

          if (part) {
            row.icon = part;
            continue;
          }
        }
        for (const name of [row.id ? '#' + row.id : '', row.name, row.full, row.full_name_mi18n, row.name_mi18n]) {
          if (!name) {
            continue;
          }
          const data = artwork(game, type, name);

          if (data) {
            row.icon = data;
            break;
          }
        }
      }
      if (!row.icon?.startsWith('data:image/')) {
        if (route) {
          reportMissing(feature, ...route, row.name, row.id);
        }
        missing.push(row);
      }
    }
    if (!missing.length) {
      return;
    }
    if (typeof prepare !== 'function') {
      for (const x of missing) {
        x.icon = '';
      }

      return;
    }
    if (kind && Object.hasOwn(extra, kind)) {
      if (missing.some(x => !x.icon)) {
        const list = await catalog(extra[kind as keyof typeof extra]).catch(() => []);

        for (const x of missing) {
          if (x.icon) {
            continue;
          }
          x.icon = list.find(e => e.name === x.name)?.icon ?? '';
        }
      }
      await prepare(missing);
    } else {
      await prepare(missing, kind);
    }
  };
}
