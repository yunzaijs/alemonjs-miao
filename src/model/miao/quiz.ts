import { randomBytes, randomInt } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { characterTable } from './library';
import { miaoRouteRules } from '@src/constants/mihoyo';
type Game = 'gs' | 'sr';
type Kind = 'skills' | 'constellations';
interface Session {
  Platform: string;
  BotId?: string;
  UserId: string;
  SpaceId?: string;
  ChannelId?: string;
  GuildId?: string;
  IsPrivate?: boolean;
  IsMaster?: boolean;
  name: string;
  Target?: { scope: string; targetId: string; BotId?: string };
}
type Prompt = { kind: Kind; clue: string; solution: string; hint: string; detail: string; options: string[] };
type Round = Prompt & { owner: string; id: string; mode: string; expires: number };
export const rules = [
  '发送 /原神猜角色 或 /星铁猜角色，题目保留 3 分钟。',
  '点击 A 至 D 选项，或发送对应游戏的指令，如 /星铁答题 B。',
  '点击提示查看属性。困难题优先选择属性接近的角色。',
  '同一群可共同作答。首位答对即结束，出题人或机器人主人可提前揭晓。'
];
export type QuizView = {
  game: Game;
  status: '出题' | '提示' | '答对了' | '答案' | '帮助';
  mode: string;
  clue: string;
  id: string;
  options: string[];
  answer?: string;
  hint?: string;
  seconds: number;
};
const lifetime = 180;

export function quizKey(e: Session, game: Game) {
  const bot = e.Target?.BotId ?? e.BotId;

  if (!e.Platform || !bot || !e.UserId) {
    return;
  }
  const privateChat = e.name.startsWith('private.') || e.IsPrivate;
  const room = privateChat ? e.UserId : (e.Target?.targetId ?? e.ChannelId ?? e.SpaceId);

  if (!room) {
    return;
  }

  return (
    'data:alemonjs-miao:quiz:' +
    JSON.stringify([e.Platform, bot, game, privateChat ? 'private' : (e.Target?.scope ?? 'group'), privateChat ? '' : (e.GuildId ?? ''), room])
  );
}
const pool = new Map<string, Omit<Prompt, 'options'>[]>();

export function questions(game: Game, kind: Kind) {
  const key = game + kind;
  const cached = pool.get(key);

  if (cached) {
    return cached;
  }
  const byName = new Map<string, Omit<Prompt, 'options'> | null>();

  for (const row of characterTable(game)) {
    for (const raw of row[kind]) {
      const clue = raw?.trim();

      if (!clue || clue.length > 24 || clue.includes(row.name) || /[<>{}$]/.test(clue)) {
        continue;
      }
      const hint = [row.star ? row.star + ' 星' : '', ...row.tags.slice(0, 2)].filter(Boolean).join(' · ');
      const detail = [hint, row.birth && '生日 ' + row.birth, row.cv[0] && '中文配音 ' + row.cv[0]].filter(Boolean).join(' · ');

      if (byName.has(clue)) {
        if (byName.get(clue)?.solution !== row.name) {
          byName.set(clue, null);
        }
        continue;
      }
      byName.set(clue, { kind, clue, solution: row.name, hint, detail });
    }
  }
  const values = [...byName.values()].filter((item): item is NonNullable<typeof item> => !!item);

  pool.set(key, values);

  return values;
}
function mix<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [items[i], items[j]] = [items[j], items[i]];
  }

  return items;
}
export function question(game: Game, mode: string): Prompt | undefined {
  const kind = /命座|星魂/.test(mode) ? 'constellations' : /技能|天赋/.test(mode) ? 'skills' : randomInt(2) ? 'skills' : 'constellations';
  const all = questions(game, kind);

  if (!all.length) {
    return;
  }
  const chosen = all[randomInt(all.length)];
  const roster = characterTable(game).filter(x => x.name !== chosen.solution && !chosen.clue.includes(x.name));
  const answer = characterTable(game).find(x => x.name === chosen.solution);
  const choices = mix(roster);

  if (mode.includes('困难') && answer) {
    const similarity = (x: typeof answer) => x.tags.slice(0, 2).filter(t => answer.tags.includes(t)).length * 2 + Number(x.star === answer.star);

    choices.sort((a, b) => similarity(b) - similarity(a));
  }
  const names = [...new Set(choices.map(x => x.name))].slice(0, 3);

  if (names.length !== 3) {
    return;
  }

  return { ...chosen, options: mix([...names, chosen.solution]) };
}
const take = "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0";

export async function quiz(e: Session, text: string): Promise<QuizView | string> {
  const [, prefix, mode, letter, id] = miaoRouteRules.quiz.exec(text) ?? [];
  const game = prefix === '星铁' ? 'sr' : 'gs';

  if (!mode || (letter && mode !== '答题')) {
    return '请使用猜角色帮助查看玩法。';
  }
  if (mode === '猜角色帮助') {
    return { game, status: '帮助', mode: '猜角色', clue: '', id: '', options: [], seconds: lifetime };
  }
  if ((game === 'gs' && mode.includes('星魂')) || (game === 'sr' && mode.includes('命座'))) {
    return '原神请使用命座猜角色，星铁请使用星魂猜角色。';
  }
  const key = quizKey(e, game);

  if (!key) {
    return '当前会话缺少标识，无法开始答题。';
  }
  const db = getIoRedis();
  const start = mode?.endsWith('猜角色') || mode?.endsWith('困难') || mode?.endsWith('普通');
  let raw = await db.get(key);

  if (!raw && start && mode !== '结束猜角色' && !id) {
    const item = question(game, mode);

    if (!item) {
      return '当前资料暂时无法生成题目。';
    }
    const data: Round = { ...item, id: randomBytes(4).toString('hex'), owner: e.UserId, mode, expires: Date.now() + lifetime * 1000 };
    const created = JSON.stringify(data);

    raw = (await db.set(key, created, 'EX', lifetime, 'NX')) ? created : await db.get(key);
  }
  if (!raw) {
    return '当前没有进行中的题目，请重新开始。';
  }
  const round = JSON.parse(raw) as Round;
  const seconds = Math.ceil((round.expires - Date.now()) / 1000);

  if (seconds <= 0 || (id && round.id !== id)) {
    return '题目已结束或已更换，请查看最新题目。';
  }
  const type = game === 'gs' ? ['天赋', '命座'] : ['技能', '星魂'];
  const view: QuizView = {
    game,
    status: '出题',
    mode: round.mode,
    clue: type[round.kind === 'skills' ? 0 : 1] + '「' + round.clue + '」属于谁？',
    id: round.id,
    seconds,
    options: round.options
  };

  if (mode === '猜角色提示') {
    return { ...view, status: '提示', hint: round.hint };
  }
  if (mode === '答题') {
    if (!letter) {
      return '请发送 /' + prefix + '答题 A，或点击选项。';
    }
    if (round.options['ABCD'.indexOf(letter.toUpperCase())] !== round.solution) {
      return '这次没猜对，可以继续作答。';
    }
  } else if (mode === '看答案' || mode === '结束猜角色') {
    if (round.owner !== e.UserId && !e.IsMaster) {
      return '仅出题人或机器人主人可以提前揭晓。';
    }
  } else {
    return view;
  }
  if (!Number(await db.eval(take, 1, key, raw))) {
    return '本题已经结束。';
  }

  return { ...view, status: mode === '答题' ? '答对了' : '答案', hint: round.detail, answer: round.solution };
}
