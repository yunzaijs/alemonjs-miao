import { getIoRedis } from '@alemonjs/db';
import presets from '@src/assets/character/alias.json';
import { SR_FACE } from '@src/assets/character/index.js';
import { GS_CHARACTERS } from './characters';
import { miaoRouteRules as rules } from '@src/constants/mihoyo';

export const gameNames = { gs: '原神', sr: '星铁' };
export type Game = keyof typeof gameNames;
export type Alias = { game: Game; name: string; alias: string; custom: boolean };
const games: Game[] = ['gs', 'sr'];
const roster = Object.values(GS_CHARACTERS);
const labels = { gs: new Set(roster.map(c => c.name)), sr: SR_FACE };
const fold = (s: string) => s.normalize('NFKC').trim().toLowerCase();
const canonical = new Set([...labels.sr, ...labels.gs, ...roster.map(c => c.abbr)].map(fold));
const base: Record<Game, Map<string, Alias>> = { gs: new Map(), sr: new Map() };

// 预设名称来自 miao-plugin resources/meta-{gs,sr}/character/alias.js，MIT，见仓库 LICENSE。
for (const game of games) {
  const table = base[game];

  function add(name: string, alias: string) {
    const key = fold(alias);

    if (key && !table.has(key)) {
      table.set(key, { game, name, alias: alias.trim(), custom: false });
    }
  }
  for (const n of labels[game]) {
    add(n, n);
  }
  if (game === 'gs') {
    for (const c of roster) {
      add(c.name, c.abbr);
    }
  }
  for (const [name, list] of Object.entries(presets[game])) {
    if (labels[game].has(name)) {
      for (const word of list.split(',')) {
        add(name, word);
      }
    }
  }
}
export function scopeKey(platform: string, bot: string) {
  return platform && bot ? 'data:alemonjs-miao:role-alias:' + JSON.stringify([platform, bot]) : '';
}
export async function customAliases(scope: string) {
  const custom: Alias[] = [];

  if (!scope) {
    return custom;
  }
  const hash = await getIoRedis().hgetall(scope);

  for (const [key, value] of Object.entries(hash)) {
    const game = games.find(g => key.startsWith(g + ':'));

    if (!game) {
      continue;
    }
    const [name, alias] = value.split('\n');

    if (alias && labels[game].has(name) && fold(alias) === key.slice(3) && !base[game].has(fold(alias))) {
      custom.push({ game, name, alias, custom: true });
    }
  }

  return custom.sort((a, b) => a.name.localeCompare(b.name, 'zh') || a.alias.localeCompare(b.alias, 'zh'));
}
export function findAliases(term: string, game: Game | undefined, custom: Alias[]) {
  const key = fold(term);

  return (game ? [game] : games).flatMap(g => {
    const x = base[g].get(key) ?? custom.find(c => c.game === g && fold(c.alias) === key);

    return x ? [x] : [];
  });
}
export function roleAliases(role: Alias, custom: Alias[]) {
  return [...custom, ...base[role.game].values()].filter(x => x.game === role.game && x.name === role.name && x.name !== x.alias);
}
const addScript =
  "if redis.call('HLEN',KEYS[1])+#ARGV/2>512 then return -1 end; for i=1,#ARGV,2 do if redis.call('HEXISTS',KEYS[1],ARGV[i])==1 then return 0 end end; return redis.call('HSET',KEYS[1],unpack(ARGV))";
const removeScript = "if redis.call('HGET',KEYS[1],ARGV[1])~=ARGV[2] then return 0 end; return redis.call('HDEL',KEYS[1],ARGV[1])";

export async function editAliases(scope: string, master: boolean, role: Alias, words: string[] | null) {
  if (!master || !scope) {
    return '仅机器人主人可管理当前机器人的角色别名。';
  }
  const { game, name, alias } = role;

  if (!words) {
    if (!role.custom) {
      return '预设名称和简称不能删除。';
    }
    const n = await getIoRedis().eval(removeScript, 1, scope, game + ':' + fold(alias), name + '\n' + alias);

    return n === 1 ? '已删除 ' + name + ' 的别名「' + alias + '」。' : '别名已经变更，请重新查询。';
  }
  if (!words.length || words.length > 10) {
    return '一次可添加 1～10 个别名。';
  }
  const keys = words.map(fold);

  if (new Set(keys).size !== words.length || keys.some(x => canonical.has(x) || base[game].has(x))) {
    return '包含重复别名或预设名称，本次未添加。';
  }
  if (
    keys.some(
      x => !/^[\p{L}\p{N}·_-]{1,16}$/u.test(x) ||
        /^\d+$|^(原神|星铁|绝区零|米游社|米哈游|喵喵|角色|武器|深渊|面板|绑定|删除|设置|攻略|帮助|登录|更新|刷新|查看|取消)/.test(x)
    )
  ) {
    return '请使用 1～16 位文字、字母、数字、间隔号、横线或下划线，避开纯数字和指令前缀。';
  }
  const fields = keys.flatMap((x, i) => [game + ':' + x, name + '\n' + words[i]]);
  const n = Number(await getIoRedis().eval(addScript, 1, scope, ...fields));

  return n > 0 ? '已为 ' + name + ' 添加 ' + words.join('、') + '。' : n < 0 ? '当前机器人最多保存 512 个别名。' : '自定义别名已存在，本次未添加。';
}

const queries = [
  'materialGuide',
  'updateMaterial',
  'voice',
  'gsRoleGuide',
  'signature',
  'roleSample',
  'srDragon',
  'srShield',
  'srMatrix',
  'srSupport',
  'srHealing',
  'srWeaponDetail',
  'weaponCompare',
  'gearChange',
  'profileDetail',
  'groupTop',
  'rankList',
  'srGuide',
  'growth',
  'srPromotion',
  'charWiki',
  'charMaterial',
  'atlas',
  'banner'
] as const;

export type Hit = { game: Game; text: string; route: (typeof queries)[number] };
// 只替换角色槽位，并用原始业务正则二次确认。别名不能生成其他类型的指令。
export function resolveAliasQuery(input: string, custom: Alias[]) {
  const m = /^[/!！#＃](原神|星铁)?(喵喵)?((?:群内|群)?(?:最强|最高|极限|第一)\s*|[中日英韩][文语]|刷新|更新)?(.{1,120})$/.exec(input);

  if (!m) {
    return [];
  }
  const [, game, namespace = '', prefix = '', body] = m;
  // 先将“最高审判官”“第一律者”等视作完整名称，未命中时再尝试榜单与语音前缀。
  const variants = [{ lead: '', rest: prefix + body }];

  if (prefix) {
    variants.push({ lead: prefix, rest: body });
  }
  if (namespace && game) {
    variants.push({ lead: '', rest: namespace + prefix + body });
  }
  const hits: Hit[] = [];
  const extra = new Map(custom.map(x => [x.game + ':' + fold(x.alias), x]));

  for (const g of games) {
    if (game && gameNames[g] !== game) {
      continue;
    }
    for (const { lead, rest } of variants) {
      for (let i = Math.min(32, rest.length); i > 0; i--) {
        const key = fold(rest.slice(0, i));
        const role = base[g].get(key) ?? extra.get(g + ':' + key);

        if (!role) {
          continue;
        }
        const text = '/' + gameNames[g] + lead + role.name + rest.slice(i);
        const route = queries.find(k => {
          const groups = rules[k].exec(text)?.groups;

          return (groups?.character ?? groups?.name) === role.name;
        });

        if (route) {
          hits.push({ game: g, text, route });
          break;
        }
      }
      if (hits.some(x => x.game === g)) {
        break;
      }
    }
  }

  return hits;
}
