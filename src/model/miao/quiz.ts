import { allowed, loadVoices, languages } from './voice';
import { choosePuzzle, type Puzzle } from './birthdayQuiz';
import { languageQuestion, specialRoles } from './quizSpecial';
import { playIntel, profiles, type IntelView, type IntelRound } from './intel';
import { finishQuiz, quizRank, type QuizRankData } from './quizRank';
import { randomBytes, randomInt } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { publicFilter } from './libraryFilter';
import { characterTable, actors, actorKey } from './library';
import { miaoRouteRules } from '@src/constants/mihoyo';
type Game = 'gs' | 'sr';
type Kind = 'skills' | 'constellations' | 'birthday' | 'cn' | 'jp' | 'dish' | 'language' | 'greeting';
export interface Session {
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
type Prompt = {
  audio?: string;
  puzzle?: Puzzle;
  portrait?: string;
  hints?: string[];
  filter?: string;
  kind: Kind | 'audio';
  clue: string;
  solution: string;
  hint: string;
  detail: string;
  options: string[];
};
type Round = Prompt & { owner: string; id: string; mode: string; expires: number };
export const rules = [
  '发送 /原神猜角色 或 /星铁猜角色，题目保留 3 分钟。',
  '点击 A 至 D 选项，或发送对应游戏的指令，如 /星铁答题 B。',
  '发送 /原神猜生日贺图，观察局部猜角色，提示逐步扩大画面，揭晓后可看全图。',
  '原神料理猜角色用特色料理出题。多语言猜角色看头像选名字，使用 A 至 F，不提供提示。',
  '简单题开局给两条线索，困难题优先选择属性接近的角色。',
  '限定题库可发 /原神命座猜角色 火 或 /星铁技能猜角色 量子，至少需要 4 名角色。',
  '资料题可选中配、日配，原神另有生日题。例如 /星铁日配猜角色。',
  '群聊简单、普通题首答正确得 1 分，困难题得 2 分。私聊练习不计分。',
  '情报题用 /原神情报猜角色 开局，发送 /原神情报作答 胡桃，八次内猜中得 1 分。',
  '首位答对即结束，出题人或机器人主人可提前揭晓。',
  '发送 /原神猜角色排名 或 /星铁猜角色排名 查看本群周榜，可切换日、月、年榜。'
];
export type QuizView = {
  audio?: string;
  game: Game;
  puzzle?: Puzzle;
  portrait?: string;
  dish?: string;
  lookup?: string;
  topic?: string;
  ranking?: QuizRankData;
  intel?: IntelView;
  feedback?: string;
  wrong?: string;
  status: '推理中' | '再试一次' | '排名' | '出题' | '提示' | '答对了' | '答案' | '帮助';
  mode: string;
  clue: string;
  id: string;
  options: string[];
  answer?: string;
  hint?: string;
  filter?: string;
  hints?: string[];
  totalHints?: number;
  seconds: number;
};
const lifetime = 180;

export const isPrivateQuiz = (e: Session) => e.name.startsWith('private.') || e.IsPrivate === true || e.Target?.scope === 'private';
export function quizKey(e: Session, game: Game) {
  const bot = e.Target?.BotId ?? e.BotId;

  if (!e.Platform || !bot || !e.UserId) {
    return;
  }
  const privateChat = isPrivateQuiz(e);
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
    const voice = kind === 'cn' || kind === 'jp';
    const food = kind === 'dish' && game === 'gs' ? specialRoles.get(row.name) : undefined;
    const clues =
      kind === 'language' ? [] : kind === 'dish' ? [food?.dish] : kind === 'birthday' ? [row.birth] : voice ? actors(row.cv[kind === 'cn' ? 0 : 1]) : row[kind];

    for (const raw of clues) {
      const clue = raw?.trim();

      if (!clue || clue.length > 24 || /[<>{}$]/.test(clue)) {
        continue;
      }
      const unique = voice ? actorKey(clue) : clue;

      if (!unique) {
        continue;
      }
      const hint = [row.star ? row.star + ' 星' : '', ...row.tags.slice(0, 2)].filter(Boolean).join(' · ');
      const detail = [
        food?.base && '基础料理 ' + food.base,
        hint,
        row.birth && '生日 ' + row.birth,
        ...row.cv.map((v, i) => actors(v).length && (i ? '日文配音 ' : '中文配音 ') + v)
      ]
        .filter(Boolean)
        .join(' · ');

      if (byName.has(unique)) {
        if (byName.get(unique)?.solution !== row.name) {
          byName.set(unique, null);
        }
        continue;
      }
      byName.set(unique, clue.includes(row.name) ? null : { kind, clue, solution: row.name, hint, detail });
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
type Role = ReturnType<typeof characterTable>[number];
function hintPlan(game: Game, answer: Role, options: Role[], kind: Prompt['kind'], easy = false) {
  const fields: [string, (x: Role) => string][] = [
    ['星级', x => (x.star ? x.star + ' 星' : '')],
    [game === 'gs' ? '元素' : '属性', x => (x.tags[0] === 'multi' ? '多元素' : x.tags[0])],
    [game === 'gs' ? '武器' : '命途', x => x.tags[1]],
    ['生日', x => (kind === 'birthday' ? '' : x.birth)],
    ['中文配音', x => (kind === 'cn' ? '' : actors(x.cv[0]).join('、'))],
    ['日文配音', x => (kind === 'jp' ? '' : actors(x.cv[1]).join('、'))]
  ];
  const candidates = fields.map(([label, get]) => ({ label, value: get(answer), get })).filter(x => x.value && !x.value.includes(answer.name));
  const plan: string[] = [];
  let left = options;

  while (plan.length < 3) {
    const ranked = candidates
      .map(c => ({ c, keep: left.filter(x => c.get(x) === c.value) }))
      .filter(x => x.keep.length < left.length)
      .sort((a, b) => b.keep.length - a.keep.length);
    const next = ranked[0];

    if (easy && plan.length < 2 && (!next || next.keep.length === 1)) {
      const excluded = options
        .filter(x => x !== answer)
        .map(x => ({ x, text: '排除选项 · ' + 'ABCD'[options.indexOf(x)] }))
        .filter(x => !plan.includes(x.text) && (left.length > 2 ? left.includes(x.x) : !left.includes(x.x)));

      if (excluded.length) {
        const pick = excluded[randomInt(excluded.length)];

        plan.push(pick.text);
        left = left.filter(x => x !== pick.x);
        continue;
      }
    }
    if (!next) {
      break;
    }
    plan.push(next.c.label + ' · ' + next.c.value);
    candidates.splice(candidates.indexOf(next.c), 1);
    left = next.keep;
  }

  return plan;
}
export function wrongFeedback(game: Game, options: string[], solution: string, wrong: string) {
  const roles = characterTable(game).filter(x => options.includes(x.name));
  const correct = roles.find(x => x.name === solution);
  const guess = roles.find(x => x.name === wrong);

  if (!correct || !guess || roles.length !== 4 || solution === wrong) {
    return;
  }
  const tests: [string, (x: Role) => string | number][] = [
    [game === 'gs' ? '元素' : '属性', x => x.tags[0]],
    [game === 'gs' ? '武器' : '命途', x => x.tags[1]],
    ['星级', x => x.star]
  ];

  for (const [label, get] of tests) {
    const values = roles.map(get);

    if (values.every(Boolean) && get(correct) !== get(guess) && values.filter(v => v === get(correct)).length >= 2) {
      return '目标角色的' + label + '与「' + wrong + '」不同。';
    }
  }
}
const advanceHint = `if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
local ttl=redis.call('PTTL',KEYS[1])
if ttl<=0 then return 0 end
local prev=math.max(tonumber(ARGV[4]),tonumber(redis.call('GET',KEYS[2]) or '0'))
local requested=tonumber(ARGV[2])
if requested>prev+1 then return -1 end
local step=math.min(tonumber(ARGV[3]),requested==0 and prev+1 or requested)
if step>prev then redis.call('SET',KEYS[2],step,'PX',ttl) end
return step`;

export function question(game: Game, mode: string, filter = '', roles = characterTable(game)): Prompt | undefined {
  if (mode === '多语言猜角色') {
    return game === 'gs' ? languageQuestion(roles.map(r => r.name)) : undefined;
  }
  const kinds: Kind[] = mode.startsWith('料理')
    ? ['dish']
    : mode.startsWith('资料')
      ? game === 'gs'
        ? ['birthday', 'cn', 'jp']
        : ['cn', 'jp']
      : mode.startsWith('生日')
        ? ['birthday']
        : mode.startsWith('中配')
          ? ['cn']
          : mode.startsWith('日配')
            ? ['jp']
            : /命座|星魂/.test(mode)
              ? ['constellations']
              : /技能|天赋/.test(mode)
                ? ['skills']
                : ['skills', 'constellations'];
  const allowed = new Set(roles.map(x => x.name));
  const all = mix(kinds)
    .map(kind => questions(game, kind).filter(q => {
        if (!allowed.has(q.solution)) {
          return false;
        }
        let count = 0;

        return roles.some(x => !q.clue.includes(x.name) && ++count >= 4);
      })
    )
    .find(items => items.length);

  if (!all) {
    return;
  }
  const chosen = all[randomInt(all.length)];
  const roster = roles.filter(x => x.name !== chosen.solution && !chosen.clue.includes(x.name));
  const answer = roles.find(x => x.name === chosen.solution)!;
  const choices = mix(roster);

  if (mode.includes('困难') && answer) {
    const similarity = (x: typeof answer) => x.tags.slice(0, 2).filter(t => answer.tags.includes(t)).length * 2 + Number(x.star === answer.star);

    choices.sort((a, b) => similarity(b) - similarity(a));
  }
  const names = [...new Set(choices.map(x => x.name))].slice(0, 3);

  if (names.length !== 3) {
    return;
  }

  const options = mix([...names, chosen.solution]);
  const hints = hintPlan(
    game,
    answer,
    options.map(n => roles.find(r => r.name === n)!),
    chosen.kind,
    mode.endsWith('简单')
  );

  if (hints.length < 2) {
    hints.unshift('排除选项 · ' + 'ABCD'[options.indexOf(names[randomInt(names.length)])]);
  }
  if (hints.length === 1) {
    hints.push(chosen.hint);
  }

  return { ...chosen, filter, hints, options };
}

export async function quiz(e: Session, text: string, source = loadVoices): Promise<QuizView | string> {
  const [, prefix, input, letter, id] = miaoRouteRules.quiz.exec(text) ?? [];
  const [mode, ...terms] = (input ?? '').trim().split(/ +/);
  const filter = terms.join(' ');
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
  if (game === 'sr' && /^(猜生日贺图|料理|多语言)/.test(mode)) {
    return '该玩法目前仅支持原神。';
  }
  if (game === 'sr' && mode.startsWith('生日')) {
    return '星铁角色库暂无生日资料，请改用 /星铁中配猜角色 或 /星铁日配猜角色。';
  }
  const key = quizKey(e, game);

  if (!key) {
    return '当前会话缺少标识，无法开始答题。';
  }
  const privateChat = isPrivateQuiz(e);

  if (mode.startsWith('猜角色排名')) {
    if (privateChat) {
      return '请在群聊查看猜角色排名，私聊练习不计分。';
    }
    if (id) {
      return '排名指令无需题号。';
    }

    return { game, status: '排名', mode, clue: '', options: [], id: '', seconds: 0, ranking: await quizRank(key, e.UserId, mode.slice(5)) };
  }
  const db = getIoRedis();
  const start =
    mode.endsWith('猜语音') || mode === '猜生日贺图' || mode?.endsWith('猜角色') || mode?.endsWith('困难') || mode?.endsWith('普通') || mode.endsWith('简单');
  let raw = await db.get(key);

  if (!raw && start && mode !== '结束猜角色' && !id) {
    const meta = { id: randomBytes(4).toString('hex'), owner: e.UserId, expires: Date.now() + lifetime * 1000 };
    let data: IntelRound | Round;

    if (mode === '情报猜角色') {
      const table = profiles(game);

      data = { ...meta, mode, solution: table[randomInt(table.length)].name, guesses: [] };
    } else if (mode.endsWith('猜语音')) {
      const lang = languages.find(x => mode.startsWith(x)) ?? '中';
      const table = characterTable(game);
      let prompt: Prompt | undefined;

      for (const role of mix([...table]).slice(0, 3)) {
        const pack = await source(game, role.name).catch(() => null);
        const clips = pack?.rows.filter(x => allowed(x.links[lang]) && !/初次见面|自我介绍/.test(x.title));

        if (!clips?.length) {
          continue;
        }
        const clip = clips[randomInt(clips.length)];
        const options = mix([role, ...mix(table.filter(r => r.name !== role.name)).slice(0, 3)]);
        const hints = hintPlan(game, role, options, 'audio').slice(0, 2);

        prompt = {
          kind: 'audio',
          audio: clip.links[lang],
          clue: '点击「试听」后，选出说话的角色。',
          solution: role.name,
          options: options.map(r => r.name),
          hints,
          hint: hints[0] ?? '排除 ' + options.find(r => r !== role)?.name,
          detail: lang + '文语音 · ' + clip.title
        };
        break;
      }
      if (!prompt) {
        return '暂时没有可试听的语音，请切换语言或稍后重试。';
      }
      data = { ...prompt, ...meta, mode, expires: Date.now() + lifetime * 1000 };
    } else if (mode === '猜生日贺图') {
      const table = characterTable('gs');
      const chosen = await choosePuzzle(new Set(table.map(r => r.name)));

      if (!chosen) {
        return '暂时无法加载官方贺图，请稍后再试。';
      }
      const { name, puzzle } = chosen;
      const role = table.find(r => r.name === name)!;
      const options = mix([
        name,
        ...mix(table.filter(r => r.name !== name))
          .slice(0, 3)
          .map(r => r.name)
      ]);
      const hints = hintPlan(
        'gs',
        role,
        table.filter(r => options.includes(r.name)),
        'greeting'
      ).slice(0, 2);

      if (hints.length < 2) {
        hints.unshift('排除选项 · ' + 'ABCD'[options.findIndex(n => n !== name)]);
      }
      if (hints.length < 2) {
        hints.push('生日 · ' + role.birth);
      }
      data = {
        ...meta,
        expires: Date.now() + lifetime * 1000,
        mode,
        kind: 'greeting',
        puzzle,
        options,
        hints,
        solution: name,
        hint: hints[0],
        detail: '原神官方 · 米游社帖子 ' + puzzle.post + ' · ' + puzzle.date,
        clue: '这张生日贺图属于谁？'
      };
    } else {
      const table = characterTable(game);
      const criteria = filter ? publicFilter(table, filter) : undefined;

      if (criteria?.error) {
        return criteria.error;
      }
      const roles = criteria ? table.filter(criteria.matches) : table;

      if (roles.length < 4) {
        return '符合条件的角色不足 4 名，请放宽筛选条件。';
      }
      const item = question(game, mode, filter, roles);

      if (!item) {
        return '当前资料暂时无法生成题目。';
      }
      data = { ...item, ...meta, mode };
    }
    const created = JSON.stringify(data);

    raw = (await db.set(key, created, 'EX', lifetime, 'NX')) ? created : await db.get(key);
  }
  if (!raw) {
    return '当前没有进行中的题目，请重新开始。';
  }
  const round = JSON.parse(raw) as Round | IntelRound;
  const seconds = Math.ceil((round.expires - Date.now()) / 1000);

  if (seconds <= 0 || (id && round.id !== id)) {
    return '题目已结束或已更换，请查看最新题目。';
  }
  if ('guesses' in round) {
    return playIntel(e, key, raw, round, game, mode, filter, seconds, privateChat);
  }
  if (mode === '情报作答') {
    return '当前是选择题，请按字母作答。';
  }
  const topic = {
    audio: '听音辨人',
    dish: '特色料理',
    greeting: '生日贺图',
    language: '多语言',
    birthday: '生日',
    cn: '中文配音',
    jp: '日文配音',
    skills: game === 'gs' ? '天赋' : '技能',
    constellations: game === 'gs' ? '命座' : '星魂'
  }[round.kind];
  const language = round.kind === 'language';
  const dish = round.kind === 'dish';
  const birthday = round.kind === 'birthday';
  const voice = round.kind === 'cn' || round.kind === 'jp';
  const clue = birthday ? round.clue.replace('-', '月') + '日' : round.clue;
  const view: QuizView = {
    game,
    status: '出题',
    mode: round.mode,
    filter: round.filter,
    audio: allowed(round.audio) || undefined,
    puzzle: round.puzzle,
    topic: round.audio || round.puzzle || voice || birthday || dish || language ? topic : undefined,
    portrait: round.portrait,
    dish: dish ? clue : undefined,
    clue:
      language || round.audio || round.puzzle
        ? clue
        : birthday
          ? '谁的生日是 ' + clue + '？'
          : voice
            ? '谁的' + topic + '是「' + clue + '」？'
            : topic + '「' + clue + '」属于谁？',
    id: round.id,
    seconds,
    options: round.options
  };

  const hints = round.hints?.length ? round.hints : [round.hint];
  const initial = round.mode.endsWith('简单') ? Math.min(2, hints.length) : dish && !round.mode.endsWith('困难') ? 1 : 0;

  if (mode.startsWith('猜角色提示')) {
    if (language) {
      return '多语言题不提供提示，请选择 A 至 F。';
    }
    const requested = Number(mode.slice(5));
    const step = Number(await db.eval(advanceHint, 2, key, key + ':hint:' + round.id, raw, requested, hints.length, initial));

    if (!step) {
      return '题目已结束或已更换，请查看最新题目。';
    }
    if (step < 0) {
      return '请按顺序查看提示。';
    }
    const shown = hints.slice(0, step);

    return { ...view, status: '提示', hint: shown.join(' / '), hints: shown, totalHints: hints.length };
  }
  if (mode === '答题') {
    if (!letter) {
      return '请发送 /' + prefix + '答题 A，或点击选项。';
    }
    const wrong = round.options['ABCDEF'.indexOf(letter.toUpperCase())];

    if (!wrong) {
      return '本题请在 A 至 D 中选择。';
    }

    if (wrong !== round.solution) {
      const seen = Math.max(initial, Number(await db.get(key + ':hint:' + round.id)));
      const shown = seen ? hints.slice(0, seen) : undefined;
      const feedback = (seen ? undefined : wrongFeedback(game, round.options, round.solution, wrong)) ?? '这次没猜对，可以继续作答。';

      return { ...view, status: '再试一次', feedback, wrong, hints: shown, hint: shown?.join(' / '), totalHints: hints.length };
    }
  } else if (mode === '看答案' || mode === '结束猜角色') {
    if (round.owner !== e.UserId && !e.IsMaster) {
      return '仅出题人或机器人主人可以提前揭晓。';
    }
  } else {
    const shown = hints.slice(0, initial);

    return initial ? { ...view, hints: shown, hint: shown.join(' / '), totalHints: hints.length } : view;
  }
  const points = mode === '答题' && !privateChat ? (round.mode.endsWith('困难') ? 2 : 1) : 0;

  if (!(await finishQuiz(key, raw, e.UserId, points))) {
    return '本题已经结束。';
  }

  return {
    ...view,
    status: mode === '答题' ? '答对了' : '答案',
    hint: round.detail + (points ? ' · 本题 +' + points + ' 分' : ''),
    answer: round.solution,
    lookup: round.audio
      ? round.solution + '语音列表'
      : round.puzzle
        ? round.solution + '图鉴'
        : language
          ? round.portrait + '图鉴'
          : dish
            ? round.solution + '图鉴'
            : birthday
              ? '生日查询 ' + clue
              : voice
                ? '声优查询 ' + (round.kind === 'jp' ? '日配 ' : '中配 ') + clue
                : undefined
  };
}
