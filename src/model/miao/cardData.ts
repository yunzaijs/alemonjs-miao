import type { AvatarInfo } from '../../img/views/AvatarCard.js';
import { getCharacterFace } from '../../assets/character/index.js';

type Row = Record<string, unknown>;

function text(...values: unknown[]) {
  return values.find((value): value is string => typeof value === 'string' && !!value.trim()) ?? '';
}

// 原神角色列表、星铁和绝区零基础角色接口、账号首页摘要使用不同字段。
export function cardAvatars(game: string, data?: Row): AvatarInfo[] {
  const rows = [data?.avatars, data?.avatar_list, data?.avatar_basic_list, data?.list].find(value => Array.isArray(value) && value.length);

  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter(a => a && typeof a === 'object')
    .map((a: Row) => {
      const name = text(a.name, a.name_mi18n, a.full_name_mi18n, a.avatar_name);
      const local = game === 'zzz' ? undefined : getCharacterFace(game === 'sr' ? 'sr' : 'gs', name);

      return {
        id: Number(a.id ?? a.avatar_id),
        name,
        level: Number(a.level ?? 0),
        element: text(a.element, a.element_type_name, a.camp_name_mi18n),
        rarity: a.rarity === 'S' ? 5 : a.rarity === 'A' ? 4 : Number(a.rarity) || 4,
        actived_constellation_num: Number(a.actived_constellation_num ?? a.rank ?? 0),
        fetter: Number(a.fetter ?? 0),
        weapon: a.weapon as AvatarInfo['weapon'],
        image: text(a.image),
        icon: local ?? text(a.icon, a.avatar_icon, a.role_square_url, a.image_url, a.avatar_icon_url, a.square_icon)
      };
    });
}
