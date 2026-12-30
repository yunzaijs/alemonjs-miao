import { issueConfirmation, consumeConfirmation } from './confirmation';
import { createHash } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { fetchProfile, type ProfileAvatar } from './enka';
type Game = 'gs' | 'sr';
export type Scope = { Platform: string; BotId?: string; UserId: string };
function equipment(a: ProfileAvatar) {
  const w = a.weapon;
  const stat = ({ key, name, value }: { key: string; name: string; value: string }) => ({ key, name, value });

  return {
    weapon: w && { name: w.name, level: w.level, affix: w.affix, rarity: w.rarity, promotion: w.promotion, stats: w.stats?.map(stat) },
    artifacts: (a.artifacts ?? [])
      .map(({ pos, setId, name, setName, rarity, level, mainKey, mainName, mainValue, subStats }) => ({
        pos,
        setId,
        name,
        setName,
        rarity,
        level,
        mainKey,
        mainName,
        mainValue,
        subStats: subStats.map(stat)
      }))
      .sort((x, y) => x.pos - y.pos),
    combat: a.combat,
    stats: a.stats?.map(x => ({ ...stat(x), base: x.base, plus: x.plus })),
    talent: a.talent
  };
}
function summary(a: ProfileAvatar, game: Game) {
  const c = a.combat ?? {};
  const ratio = (x: number) => (Number.isFinite(x) ? (100 * x).toFixed(1) + '%' : '—');
  const weapon = a.weapon;
  const stats: Record<string, string> = {
    等级: String(a.level),
    [game === 'gs' ? '命座' : '星魂']: String(a.cons),
    攻击力: Number.isFinite(c.atk) ? String(Math.round(c.atk)) : '—',
    暴击率: ratio(c[game === 'gs' ? 'cpct' : 'crit_rate']),
    暴击伤害: ratio(c[game === 'gs' ? 'cdmg' : 'crit_dmg']),
    技能: a.talent ? [a.talent.a, a.talent.e, a.talent.q].map(level => (level > 0 ? level : '—')).join('/') : '—',
    [game === 'gs' ? '武器' : '光锥']: weapon
      ? (/^\d+$/.test(weapon.name) ? '编号 ' + weapon.name : weapon.name.slice(0, 25)) + ' Lv.' + weapon.level + ' · ' + weapon.affix + '阶'
      : '—',
    [game === 'gs' ? '圣遗物' : '遗器']:
      (a.artifacts ?? [])
        .map(x => [x.pos, x.level])
        .sort((a, b) => a[0] - b[0])
        .map(x => '+' + x[1])
        .join(' ') || '—'
  };

  return { id: a.id, name: a.name.slice(0, 25), rarity: a.rarity, stats, gear: equipment(a) };
}
type Summary = ReturnType<typeof summary>;
type Version = { at: string; rows: Summary[] };
type Versions = { current: Version; previous?: Version };
export function compareProfiles(now: Summary[], base?: Summary[]) {
  const before = new Map(base?.map(a => [a.id, a]));
  const rows = now.map(a => {
    const old = before.get(a.id);

    before.delete(a.id);
    const changes = old
      ? Object.keys(a.stats)
          .filter(key => a.stats[key] !== old.stats[key])
          .map(key => [key, old.stats[key], a.stats[key]])
      : [];

    if (old?.gear && a.gear && !changes.length && JSON.stringify(old.gear) !== JSON.stringify(a.gear)) {
      changes.push(['配装或属性', '上一版', '已变化，查看备份配装']);
    }

    return { ...a, status: !base ? '已备份' : !old ? '新展示' : changes.length ? '有变化' : '未变化', changes };
  });

  for (const a of before.values()) {
    rows.push({ ...a, status: '已移出展示', changes: [] });
  }

  return rows;
}
export const swap = `
local old=redis.call('GET',KEYS[1]) or ''
if old~=ARGV[1] then return 0 end
if ARGV[2]=='' then return redis.call('DEL',KEYS[1]) end
redis.call('SET',KEYS[1],ARGV[2],'EX',2592000)
return 1`;

export function profileKey(scope: Scope, game: Game, uid: string, kind = 'backup') {
  return 'data:alemonjs-miao:' + kind + ':' + JSON.stringify([scope.Platform, scope.BotId, scope.UserId, game, uid]);
}

export function confirmVersion(key: string, raw: string | null, action = '') {
  return createHash('sha256')
    .update(JSON.stringify(action ? [key, raw, action] : [key, raw]))
    .digest('hex')
    .slice(0, 12);
}

export async function backup(scope: Scope, game: Game, op: string, getUid: () => Promise<string | undefined | null>, page = 1, fetcher = fetchProfile) {
  const purpose = 'backup:' + game;
  const claimed = /^(确认|取消)/.test(op) ? await consumeConfirmation(scope, purpose, op.split(' ')[1]) : null;

  if (op.startsWith('取消备份操作 ')) {
    return claimed ? '已取消备份操作。' : '确认已失效。';
  }
  const uid = await getUid();

  if (!uid || !/^\d{9,10}$/.test(uid)) {
    return { missingUid: true } as const;
  }
  const key = profileKey(scope, game, uid);
  const db = getIoRedis(),
    raw = await db.get(key);
  const history: Versions | undefined = raw ? JSON.parse(raw) : undefined;
  let current = history?.current,
    base = history?.previous,
    next: string | undefined;

  if (!current && op !== '备份面板') {
    return '当前 UID 没有备份，请先发送备份面板指令。';
  }
  const token = confirmVersion(key, raw);

  if (op === '删除面板备份') {
    return { confirmation: await issueConfirmation(scope, purpose, token), uid };
  }
  if (op === '备份面板' || op === '面板变化') {
    const profile = await fetcher(uid, game);

    if (!profile?.avatars.length || profile.uid !== uid || profile.avatars.length > 32) {
      return '未取得完整展示柜，原备份已保留。';
    }
    const rows = profile.avatars.map(a => summary(a, game));

    if (
      new Set(rows.map(a => a.id)).size !== rows.length ||
      rows.some(a => !Number.isSafeInteger(a.id) || a.id <= 0 || !a.name || !(Number(a.stats.等级) > 0))
    ) {
      return '角色资料异常，原备份已保留。';
    }
    base = current;
    current = { at: profile.updateTime, rows };
    if (op === '备份面板') {
      if (JSON.stringify(rows) === JSON.stringify(base?.rows)) {
        return '展示柜未变化，已保留原备份及上一版。';
      }
      next = JSON.stringify({ current, previous: base });
    }
  } else if (op === '恢复面板' || op.startsWith('确认恢复面板 ')) {
    if (!base) {
      return '还没有上一版备份。';
    }
    const restore = confirmVersion(key, raw, 'restore');

    if (op === '恢复面板') {
      return { restore: await issueConfirmation(scope, purpose, restore), uid, from: current!.at, to: base.at };
    }
    if (claimed !== restore) {
      return '确认已失效或备份、UID 已变更，请重新确认恢复。';
    }
    [current, base] = [base, current];
    next = JSON.stringify({ current, previous: base });
  } else if (op.startsWith('确认删除面板备份')) {
    if (claimed !== token) {
      return '确认已失效或备份、UID 已变更，请重新确认删除。';
    }
    next = '';
  }
  if (next && Buffer.byteLength(next) > 1024 * 1024) {
    return '备份超过 1 MB，原备份已保留。';
  }
  if ((await getUid()) !== uid) {
    return '当前 UID 已切换，请重新操作。';
  }
  if (next !== undefined && Number(await db.eval(swap, 1, key, raw ?? '', next)) !== 1) {
    return '备份已变化，请重新查看。';
  }
  if (next === '') {
    return '已删除该 UID 的两版面板备份。';
  }
  if (!current) {
    return '备份异常。';
  }
  const detail = op === '备份配装';

  if (detail && !current.rows.every(x => x.gear)) {
    return '旧版仅有摘要，请先重新备份面板。';
  }
  const all = compareProfiles(current.rows, detail ? undefined : base?.rows);
  const size = detail ? 1 : 4;
  const pages = Math.ceil(all.length / size);

  if (page < 1 || page > pages) {
    return '页码超出范围，共 ' + pages + ' 页。';
  }

  return {
    game,
    uid,
    op: op.startsWith('确认恢复面板 ') ? '已恢复面板' : op,
    at: current.at,
    base: base?.at,
    total: current.rows.length,
    changed: all.filter(a => !['未变化', '已备份'].includes(a.status)).length,
    page,
    pages,
    rows: all.slice((page - 1) * size, page * size)
  };
}
export type BackupReport = Extract<Awaited<ReturnType<typeof backup>>, { rows: unknown[] }>;
