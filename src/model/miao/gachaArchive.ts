import type { GachaItem } from './gachaLog.js';

type Archive = Record<number, GachaItem[]>;
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

function date(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(v)) {
    return false;
  }
  const t = Date.parse(v.replace(' ', 'T') + 'Z');

  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 19).replace('T', ' ') === v;
}
export function sameRecord(a: GachaItem, b: GachaItem) {
  return a.time === b.time && a.rankType === b.rankType && a.name === b.name && a.itemType === b.itemType;
}
// Accept the list exported by the helper, or the matching game section in a multi-game export.
// Strip all non-record fields before anything can be persisted or displayed.
export function parseArchive(text: string, game: 'gs' | 'sr', uid: string, allowed: number[]): Archive | string {
  if (Buffer.byteLength(text) > 2 * 1024 * 1024) {
    return '单次导入不超过 2 MB，请按时间分批。';
  }
  let data: unknown;

  try {
    data = JSON.parse(text);
  } catch {
    return '记录不是有效的 JSON，请核对完整内容。';
  }
  const sameUid = (v: unknown) => v === uid || (typeof v === 'number' && Number.isSafeInteger(v) && String(v) === uid);
  const integer = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && /^[1-9]\d*$/.test(v) ? Number(v) : NaN);
  const key = game === 'gs' ? 'hk4e' : 'hkrpg';

  if (object(data) && ('hk4e' in data || 'hkrpg' in data || 'nap' in data)) {
    const accounts = data[key];

    if (!Array.isArray(accounts)) {
      return '文件里没有当前游戏的记录。';
    }
    const matches = accounts.filter(a => object(a) && sameUid(a.uid));

    if (matches.length !== 1) {
      return '文件中没有唯一匹配当前 UID 的记录。';
    }
    data = matches[0];
  }
  const owner = object(data) ? data.uid : undefined;
  const meta = object(data) && object(data.info) ? data.info.uid : undefined;

  if ([owner, meta].some(n => n !== undefined && !sameUid(n))) {
    return '记录 UID 与当前绑定不一致。';
  }
  const list = Array.isArray(data) ? data : object(data) ? data.list : null;

  if (!Array.isArray(list) || !list.length || list.length > 5000) {
    return '每批需要 1 至 5000 条记录。';
  }
  const result: Archive = {};
  const seen = new Map<string, GachaItem>();

  for (const row of list) {
    if (!object(row) || !sameUid(row.uid === undefined ? (owner ?? meta) : row.uid)) {
      return '记录缺少 UID 或与当前绑定不一致。';
    }
    const { name, time, id } = row;
    const rank = integer(row.rank_type);
    const type = integer(row.gacha_type);
    const pool = game === 'gs' && type === 400 ? 301 : type;

    if (!allowed.includes(pool) || (row.uigf_gacha_type !== undefined && integer(row.uigf_gacha_type) !== pool)) {
      return '卡池与当前游戏或分池编号不一致。';
    }
    const kind = row.item_type;

    if (
      typeof kind !== 'string' ||
      typeof id !== 'string' ||
      !/^[1-9]\d{0,39}$/.test(id) ||
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > 96 ||
      /[\p{Cc}<>]|https?:|authkey|cookie|token/iu.test(name) ||
      !date(time) ||
      ![3, 4, 5].includes(rank) ||
      (kind !== '角色' && kind !== (game === 'gs' ? '武器' : '光锥'))
    ) {
      return '记录字段不完整，请检查字符串 ID、时间、物品名称、类别和星级。';
    }
    const item = { name: name.trim(), time, id, itemType: kind, rankType: rank, gachaType: type };
    const prev = seen.get(pool + ':' + id);

    if (prev && !sameRecord(prev, item)) {
      return '同一记录 ID 存在冲突，整批未导入。';
    }
    seen.set(pool + ':' + id, item);
    (result[pool] ??= []).push(item);
  }

  return result;
}
