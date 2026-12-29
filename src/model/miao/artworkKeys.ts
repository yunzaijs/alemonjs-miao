import { agentName } from './zzzNames.js';
export type ArtGame = 'gs' | 'sr' | 'zzz';
export const libraries = {
  common: ['公共图标', 'common'],
  gsRole: ['原神角色', 'gs-character'],
  gsEquip: ['原神装备', 'gs-equipment'],
  gsItem: ['原神材料', 'gs-item'],
  gsArt: ['原神高清', 'gs-art'],
  srRole: ['星铁角色', 'sr-character'],
  srEquip: ['星铁装备', 'sr-equipment'],
  srItem: ['星铁材料', 'sr-item'],
  srArt: ['星铁高清', 'sr-art'],
  zzzRole: ['绝区零角色', 'zzz'],
  zzzEquip: ['绝区零装备', 'zzz-equipment'],
  zzzItem: ['绝区零材料', 'zzz-item'],
  zzzArt: ['绝区零高清', 'zzz-art']
} as const;
export type Library = keyof typeof libraries;
export function library(game: ArtGame, type: string): Library {
  if (['element', 'path', 'property', 'ui', 'button'].includes(type)) {
    return 'common';
  }
  const suffix = ['weapon', 'artifact', 'part'].includes(type)
    ? 'Equip'
    : ['item', 'monster'].includes(type)
      ? 'Item'
      : ['art', 'card', 'gacha', 'weaponArt', 'cinema1', 'cinema2', 'cinema3'].includes(type)
        ? 'Art'
        : 'Role';

  return (game + suffix) as Library;
}
export function artKey(game: ArtGame, type: string, name: string, detail = '') {
  const normalize = (s: string) => s
      .normalize('NFKC')
      .replace(/<[^>]+>/g, '')
      .replace(/^【\d+】/, '')
      .replace(/[\s「」『』]/g, '')
      .replace(/[•・]/g, '·')
      .toLowerCase();
  const label = game === 'zzz' && type === 'face' ? agentName(name) : name;

  return [game, type, normalize(label), normalize(detail)].join('|');
}

export const faceAliases: Record<string, string> = { '#1671': '塞西莉亚·罗蕾', '#1691': '休琪·赫蒙德', 塞西莉亚: '塞西莉亚·罗蕾', 休琪: '休琪·赫蒙德' };
