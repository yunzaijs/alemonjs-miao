import { findDomain, domains } from './domains';
import { selectEquipment } from './equipment';
import { randomUUID } from 'node:crypto';
import { getIoRedis } from '@alemonjs/db';
import { scoreArtifact } from './artisMark';
import { catalog, pieces, type Piece } from './wiki';
import { miaoRouteRules } from '@src/constants/mihoyo';

export const slots = ['生之花', '死之羽', '时之沙', '空之杯', '理之冠'];
const boost = [7, 14.9, 22.8, 30.8, 38.7, 46.6];
const main: Record<string, number[]> = {
  生命值: [717, 1530, 2342, 3155, 3967, 4780],
  攻击力: [47, 100, 152, 205, 258, 311],
  '生命值%': boost,
  '攻击力%': boost,
  '防御力%': [8.7, 18.6, 28.6, 38.5, 48.4, 58.3],
  '元素充能效率%': [7.8, 16.6, 25.4, 34.2, 43, 51.8],
  元素精通: [28, 59.7, 91.4, 123.1, 154.8, 186.5],
  '暴击率%': [4.7, 9.9, 15.2, 20.5, 25.8, 31.1],
  '暴击伤害%': [9.3, 19.9, 30.5, 41, 51.6, 62.2],
  '治疗加成%': [5.4, 11.5, 17.6, 23.7, 29.8, 35.9],
  '物理伤害加成%': [8.7, 18.6, 28.6, 38.5, 48.4, 58.3]
};
const common = ['生命值%', '攻击力%', '防御力%', '元素精通'];
const choices = [
  ['生命值'],
  ['攻击力'],
  [...common, '元素充能效率%'],
  [...common, '物理伤害加成%', ...'火水风雷冰岩草'.split('').map(x => x + '元素伤害加成%')],
  [...common, '暴击率%', '暴击伤害%', '治疗加成%']
];
// 模拟用百分之一单位累加，展示时再取整，避免多轮累积显示误差。
const tiers: Record<string, number[]> = {
  生命值: [20913, 23900, 26888, 29875],
  攻击力: [1362, 1556, 1751, 1945],
  防御力: [1620, 1852, 2083, 2315],
  '生命值%': [408, 466, 525, 583],
  '攻击力%': [408, 466, 525, 583],
  '防御力%': [510, 583, 656, 729],
  元素精通: [1632, 1865, 2098, 2331],
  '元素充能效率%': [453, 518, 583, 648],
  '暴击率%': [272, 311, 350, 389],
  '暴击伤害%': [544, 622, 699, 777]
};

type Random = () => number;
type Roll = { key: string; amount: number };
export type Simulation = { domain?: string; id: string; set: string; piece: Piece; key: string; initial: number; rolls: Roll[] };
function pick<T>(values: T[], random: Random) {
  return values[Math.floor(random() * values.length)];
}
function roll(s: Simulation, random: Random) {
  const keys = [...new Set(s.rolls.map(x => x.key))];
  const pool = keys.length === 4 ? keys : Object.keys(tiers).filter(x => x !== s.key && !keys.includes(x));
  const key = pick(pool, random);

  s.rolls.push({ key, amount: pick(tiers[key], random) });
}
export function createSimulation(set: string, piece: Piece, random: Random = Math.random) {
  const slot = slots.indexOf(piece.slot);

  if (slot < 0) {
    throw Error('未知部位');
  }
  const state: Simulation = { id: randomUUID(), set, piece, key: pick(choices[slot], random), initial: random() < 0.2 ? 4 : 3, rolls: [] };

  for (let i = 0; i < state.initial; i++) {
    roll(state, random);
  }

  return state;
}
export function enhance(s: Simulation, all = false, random: Random = Math.random) {
  const updated = { ...s, rolls: s.rolls.slice() };
  const limit = Math.min(s.initial + 5, all ? s.initial + 5 : s.rolls.length + 1);

  while (updated.rolls.length < limit) {
    roll(updated, random);
  }

  return updated;
}
const display = (key: string, value: number) => (key.endsWith('%') ? value.toFixed(1) + '%' : String(Math.round(value)));

export function describe(s: Simulation) {
  const step = s.rolls.length - s.initial;
  const subStats = [...new Set(s.rolls.map(x => x.key))].map(key => {
    const rolls = s.rolls.filter(x => x.key === key);

    return { key, name: key.replace('%', ''), value: display(key, rolls.reduce((sum, x) => sum + x.amount, 0) / 100), rolls: rolls.length };
  });
  const art = {
    pos: slots.indexOf(s.piece.slot) + 1,
    name: s.piece.name,
    setName: s.set,
    icon: s.piece.icon,
    rarity: 5,
    level: step * 4,
    mainKey: s.key,
    mainName: s.key.replace('%', ''),
    mainValue: display(s.key, (main[s.key] ?? boost)[step]),
    subStats
  };
  const weighted = scoreArtifact(art, '').mark;
  const cv = subStats.reduce((value, x) => value + (x.key === '暴击率%' ? 2 : x.key === '暴击伤害%' ? 1 : 0) * Number.parseFloat(x.value), 0);
  const history = s.rolls.slice(s.initial).map((r, i) => ({ level: (i + 1) * 4, name: r.key.replace('%', ''), value: display(r.key, r.amount / 100) }));

  return { domain: s.domain, art, weighted, cv, history, slot: s.piece.slot, initial: s.initial };
}
export async function simulate(text: string, user: string) {
  const [, mode, raw = ''] = miaoRouteRules.simulator.exec(text) ?? [];

  const rollDomain = mode === '刷副本';

  if (!mode || (!rollDomain && mode !== '刷圣遗物' && raw.trim())) {
    return '强化每次提升 4 级，发送 /喵喵一键强化圣遗物 可直达 +20。';
  }
  const db = getIoRedis();
  const key = 'data:alemonjs-miao:simulation:artifact:' + user;
  const before = await db.get(key);
  let state: Simulation;

  if (mode === '刷圣遗物' || rollDomain) {
    const target = raw.trim();
    const part = slots.find(slot => target.endsWith(slot));
    const term = part ? target.slice(0, -part.length).trim() : target;
    const random = !term || term === '随机';
    const domain = random && rollDomain ? pick(domains, Math.random) : findDomain(term, rollDomain);

    if (rollDomain && !domain) {
      return '没有匹配的副本，请发送 /喵喵查看副本别名。';
    }
    const keyword = domain ? pick(domain.sets, Math.random) : random ? '' : term;
    const sets = selectEquipment(
      (await catalog(218)).filter(x => x.tags.includes('五星')),
      keyword
    );
    const set = sets.find(x => x.name === keyword) ?? (sets.length === 1 ? sets[0] : keyword ? undefined : pick(sets, Math.random));

    if (!set) {
      return sets.length
        ? '请指定套装名，例如 ' +
            sets
              .slice(0, 4)
              .map(x => x.name)
              .join('、')
        : '未找到五星套装，请试试 /喵喵刷圣遗物 绝缘 时之沙';
    }
    const list = await pieces(set.id).catch(() => null);
    const slot = part ?? pick(slots, Math.random);
    const piece = list?.find(x => x.slot === slot) ?? { slot, name: slot, icon: set.icon };

    state = createSimulation(set.name, piece);
    if (domain) {
      state.domain = domain.name;
    }
  } else {
    if (!before) {
      return '还没有模拟记录，发送 /喵喵刷圣遗物 开始。';
    }
    state = JSON.parse(before);
    if (mode === '查看上次圣遗物' || state.rolls.length >= state.initial + 5) {
      return describe(state);
    }
    state = enhance(state, mode === '一键强化圣遗物');
  }
  const ok = await db.eval(
    "if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2],'EX',2592000) return 1",
    1,
    key,
    before ?? '',
    JSON.stringify(state)
  );

  return ok ? describe(state) : '模拟记录已变化，请重新查看后再强化。';
}
