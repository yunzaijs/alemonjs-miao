import { rotationClock } from './rotationClock';
import { damage, stances } from './damage';
import { detonationOptions } from './dotTeam';
import type { ProfileAvatar } from './enka';
import { getIoRedis } from '@alemonjs/db';

type Game = 'gs' | 'sr';
type Action = { delta?: number; gain: number; actor: ProfileAvatar; row: number; times: number; at?: number; state: string; assist: string[] };
type Step = { name: string; title: string; times: number; at?: number; amount: number; total: number; condition: string };
export type Rotation = {
  command: string;
  created: number;
  enemy: number;
  duration?: number;
  av?: number;
  total: number;
  dps?: number;
  steps: Step[];
  members: { name: string; amount: number }[];
};
export const example = (game: Game) => (game === 'gs' ? '20秒 0@夜兰:2 3@胡桃:2x5/蒸发+夜兰' : '15秒 0@桑博:1 4@卡芙卡:2 4@卡芙卡:6+桑博');
export function simulate(game: Game, avatars: ProfileAvatar[], command: string, enemy: number): Rotation | string {
  const parts = command.trim().split(/\s+/);
  const rail = parts[0].match(/^排轴([1-9])轮$/);

  if (rail) {
    parts.shift();
  }
  const av = rail ? 50 + 100 * Number(rail[1]) : undefined;

  if (av && (game !== 'sr' || parts.some(x => x.includes('@') || x.endsWith('秒')))) {
    return '轮次排轴仅支持星铁，不可混用秒数或时间戳。';
  }
  const pool = parts[0]?.match(/^战技点(\d{1,2})(?:\/(\d{1,2}))?$/);
  let points = Number(pool?.[1] ?? 0);
  const cap = Number(pool?.[2] ?? 5);

  if (pool) {
    if (!av || !cap || points > cap) {
      return '请在星铁排轴轮数后填写战技点，初始值不能超过上限。';
    }
    parts.shift();
  }
  const auto = (parts[0] ?? '').match(/^排轴(\d{1,2}(?:\.\d{1,2})?)秒$/);

  if (auto) {
    parts.shift();
  }
  if (auto && (game !== 'gs' || !Number(auto[1]))) {
    return '自动排轴适用于原神，请指定大于零的动作间隔。';
  }
  const clock = auto ? rotationClock(Math.round(Number(auto[1]) * 100)) : undefined;
  let elapsed = 0;
  const timed = (parts[0] ?? '').match(/^(\d{1,3}(?:\.\d{1,2})?)秒$/);
  let duration = timed ? Number(timed[1]) : undefined;

  if (timed) {
    parts.shift();
  }
  if (!parts.length || parts.length > 24 || duration === 0) {
    return '请提供 1 至 24 个动作，时长须大于零。';
  }
  const actions: Action[] = [];
  const roster = new Map<number, ProfileAvatar>();

  for (const part of parts) {
    const m = part.match(/^(?:(\d{1,3}(?:\.\d{1,2})?)@)(.+)$/);
    const at = m ? Number(m[1]) : undefined;

    if (
      (actions.length > 0 && (at === undefined) !== (actions[0].at === undefined)) ||
      (at !== undefined && (at < (actions.at(-1)?.at ?? 0) || (duration !== undefined && at >= duration)))
    ) {
      return '请为所有动作按时间顺序填写秒数，动作须在结束前发生。';
    }
    const raw = m?.[2] ?? part;
    const change = raw.match(/点([+-]?\d{1,2})$/);

    if (change && !pool) {
      return '请先指定初始战技点，例如 排轴2轮 战技点3/5。';
    }
    const token = change ? raw.slice(0, -change[0].length) : raw;
    const recharge = token.match(/回能(\d{1,3})$/);

    if (recharge && !clock) {
      return '回能参数仅用于自动排轴。';
    }
    const [main, ...assist] = (recharge ? token.slice(0, -recharge[0].length) : token).split('+');
    const match = main.match(/^([^@:/：+]{1,24})(?:[:：]([1-9]\d?)(?:[xX×*]([1-9]\d?))?)?(?:\/([^/]{1,16}))?$/);

    if (!match) {
      return '动作格式错误，例如 ' + example(game);
    }
    const candidates = avatars.filter(a => a.name === match[1] || a.abbr === match[1]);

    if (candidates.length !== 1) {
      return '请在同一展示柜中提供角色全名，未能唯一匹配 ' + match[1];
    }
    const actor = candidates[0];
    const state = match[4] ?? '';

    if (state && !stances(actor.id, actor.cons).includes(state) && !(game === 'sr' && /^(?:星魂|光锥|星魂光锥)$/.test(state))) {
      return actor.name + '不支持此状态，请查看单人伤害页。';
    }
    roster.set(actor.id, actor);
    actions.push({
      delta: change ? Number(change[1]) : undefined,
      gain: Number(recharge?.[1] ?? 0),
      actor,
      state,
      at,
      row: Number(match[2] ?? 1),
      times: Number(match[3] ?? 1),
      assist
    });
  }
  if (roster.size < 2 || roster.size > 4) {
    return '请指定 2 至 4 名不同角色，每人至少一个动作。';
  }
  const team = [...roster.values()];

  if (av) {
    const queue: Action[] = [];

    for (const actor of team) {
      const speed = actor.combat?.spd;

      if (typeof speed !== 'number' || !Number.isFinite(speed) || speed <= 0) {
        return actor.name + ' 缺少有效速度，请更新面板。';
      }
      const pattern = actions.filter(a => a.actor === actor);

      for (let turn = 1; turn * 10000 <= av * speed; turn++) {
        if (queue.length >= 24) {
          return '超过 24 步，请减少轮数。';
        }
        queue.push({ ...pattern[(turn - 1) % pattern.length], at: (turn * 10000) / speed });
      }
    }
    if (!queue.length) {
      return '当前轮次内没有可执行的动作。';
    }
    actions.splice(0, actions.length, ...queue.sort((a, b) => Number(a.at) - Number(b.at)));
  }
  const steps: Step[] = [];
  const totals = new Map<string, number>();
  let total = 0;

  for (const { delta, gain, actor, row, times, at, state, assist } of actions) {
    const allies = team.filter(a => a !== actor);
    const allowed =
      game === 'sr'
        ? actor.id === 1005
          ? detonationOptions(allies)
          : []
        : ['钟离', '夜兰', '万叶'].filter((_, i) => allies.some(a => a.id === [10000030, 10000060, 10000047][i]));
    const selected = allowed.filter(a => assist.includes(a));

    if (selected.length !== assist.length) {
      return actor.name + ' 的联动需指定已入队且支持的队友，当前可选 ' + (allowed.join('、') || '无');
    }
    const result = damage(game, actor, state, selected.join(''), team, enemy);

    if (typeof result === 'string') {
      return actor.name + ' · ' + result;
    }
    const hit = result.rows[row - 1];

    if (!hit || !Number.isFinite(hit.expected) || hit.expected < 0) {
      return actor.name + ' 可用技能行 1 至 ' + result.rows.length + '，请先查看单人伤害。';
    }
    if (game === 'sr' && selected.length && !hit.contributions && !state.includes('队伍易伤')) {
      const choices = result.rows.flatMap((v, i) => (v.contributions ? [i + 1] : []));

      return '队友持续伤害需使用引爆行 ' + choices.join('、') + '，直伤行请单独输入。';
    }
    const schedule = clock?.(actor.id, actor.name, hit.slot, hit.title, times, gain, selected, at);

    if (typeof schedule === 'string') {
      return schedule;
    }
    if (schedule) {
      elapsed = schedule.end;
      if (duration && elapsed > duration) {
        return actor.name + ' 最早完成时间为 ' + elapsed + ' 秒，超过指定时长。';
      }
    }
    let pointNote: string | undefined;

    if (pool) {
      const cost = delta ?? (hit.slot === 'a' ? 1 : hit.slot === 'e' ? -1 : 0);

      if (points + cost < 0) {
        return '第 ' + (steps.length + 1) + ' 步 ' + actor.name + ' 战技点不足，剩余 ' + points + '，需要 ' + -cost + '。';
      }
      const after = Math.min(cap, points + cost);

      pointNote = '战技点 ' + points + ' → ' + after + (points + cost > cap ? '（溢出 ' + (points + cost - cap) + '）' : '');
      points = after;
    }
    const amount = hit.expected * times;

    total += amount;
    if (!Number.isSafeInteger(total)) {
      return '伤害超出可计算范围。';
    }
    totals.set(actor.name, (totals.get(actor.name) ?? 0) + amount);
    steps.push({
      name: actor.name,
      title: hit.title,
      times,
      amount,
      total,
      at: schedule?.at ?? at,
      condition: [
        pointNote,
        av ? '速度 ' + actor.combat?.spd : undefined,
        schedule?.detail,
        state,
        ...selected,
        ...(hit.contributions ?? []).map(c => c.name + ' ' + c.amount * times)
      ]
        .filter(Boolean)
        .join(' · ')
    });
  }

  if (clock) {
    duration ??= elapsed;
  }

  return {
    command,
    created: Date.now(),
    enemy,
    duration,
    av,
    total,
    dps: duration ? Math.round(total / duration) : undefined,
    steps,
    members: Array.from(totals, ([name, amount]) => ({ name, amount }))
  };
}
export async function saveRotation(key: string, r: Rotation) {
  const result = await getIoRedis()
    .multi()
    .lpush(key, JSON.stringify(r))
    .ltrim(key, 0, 19)
    .expire(key, 30 * 86400)
    .exec();

  if (!result || result.some(([err]) => err)) {
    throw Error('队伍记录写入失败');
  }
}
export async function history(key: string, order: string) {
  const records: Rotation[] = (await getIoRedis().lrange(key, 0, 19)).map(s => JSON.parse(s));

  if (order === '效率') {
    return records.filter(r => r.av && r.av > 0).sort((a, b) => b.total / Number(b.av) - a.total / Number(a.av));
  }
  if (order === 'DPS') {
    return records.filter(r => r.dps !== undefined).sort((a, b) => Number(b.dps) - Number(a.dps));
  }
  if (order.startsWith('总伤')) {
    return records.sort((a, b) => b.total - a.total);
  }

  return records;
}
