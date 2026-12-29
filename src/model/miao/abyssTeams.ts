type Role = { name: string; avatar?: string; star?: number };
type Team = { members: Role[]; up: number; mid?: number; down: number };
type PlayerRole = { name: string; level?: number; weapon?: { level?: number }; talents?: number[] };

export function parseTeams(result: unknown, roles: Role[] = []): Team[] {
  if (!Array.isArray(result) || !Array.isArray(roles)) {
    return [];
  }
  // Some responses include three short lane lists as well as the overall team list.
  type SourceTeam = { role: unknown[]; use?: unknown; up_use_num?: unknown; down_use_num?: unknown; mid_use_num?: unknown };
  const lists: unknown[][] = [];

  for (const group of result.slice(0, 20)) {
    if (!Array.isArray(group)) {
      continue;
    }
    lists.push(group);
    for (const nested of group.slice(0, 10)) {
      if (Array.isArray(nested)) {
        lists.push(nested);
      }
    }
  }
  const names = new Map<string, Role | null>();

  for (const { avatar, name, star } of roles) {
    if (typeof avatar !== 'string' || !avatar || typeof name !== 'string' || !name.trim()) {
      continue;
    }
    const key = name.trim();
    const existing = names.get(avatar);

    names.set(avatar, existing !== undefined && existing?.name !== key ? null : { avatar, name: key, star });
  }
  const traveler = roles.find(r => r.name === '旅行者');

  if (traveler) {
    for (const gender of ['Girl', 'Boy']) {
      const icon = 'https://upload-bbs.mihoyo.com/game_record/genshin/character_icon/UI_AvatarIcon_Player' + gender + '.png';

      if (!names.has(icon)) {
        names.set(icon, { avatar: traveler.avatar, star: traveler.star, name: '旅行者' });
      }
    }
  }
  function count(input: unknown) {
    const n = typeof input === 'string' && /^\d+$/.test(input) ? Number(input) : input;

    return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : undefined;
  }
  const teams = new Map<string, Team>();

  const sourceRows = lists
    .flatMap(list => list.slice(0, 200))
    .filter((v): v is SourceTeam => typeof v === 'object' && v !== null && 'role' in v && Array.isArray(v.role));

  for (const row of sourceRows) {
    if (teams.size >= 200) {
      break;
    }
    if (row.role.length !== 4) {
      continue;
    }
    const members: Role[] = [];

    for (const item of row.role) {
      if (!item || typeof item !== 'object' || !('avatar' in item) || typeof item.avatar !== 'string') {
        continue;
      }
      const role = names.get(item.avatar);

      if (role) {
        members.push(role);
      }
    }
    const ids = members.map(r => r.name).sort();

    if (new Set(ids).size !== 4) {
      continue;
    }
    const key = ids.join('|');
    const prev = teams.get(key);
    const up = count(row.up_use_num);
    const down = count(row.down_use_num);
    const mid = row.mid_use_num === undefined ? 0 : count(row.mid_use_num);

    if (up === undefined || down === undefined || mid === undefined) {
      continue;
    }
    const total = up + mid + down;

    if (!Number.isSafeInteger(total) || total === 0 || (row.use !== undefined && count(row.use) !== total)) {
      continue;
    }
    // An overall table and a lane shortlist can contain the same lineup. Keep one
    // coherent observation, never sum repeats or combine maxima from different rows.
    if (!prev || total >= prev.up + (prev.mid ?? 0) + prev.down) {
      teams.set(key, { members, up, mid, down });
    }
  }

  return [...teams.values()];
}

function evaluateTeams(teams: Team[], roster?: PlayerRole[]) {
  const owned = new Map(roster?.map(r => [r.name, r]));
  const traveler = owned.get('空') ?? owned.get('荧');

  if (traveler && !owned.has('旅行者')) {
    owned.set('旅行者', traveler);
  }
  const score = (level = 0) => (Number.isFinite(level) ? Math.max(0, Math.min(level, 100)) : 0);
  const involved = Array.from(new Set(teams.flatMap(t => t.members.map(r => r.name)))).flatMap(name => owned.get(name) ?? []);
  // 所有参与候选的持有角色使用同一套排序口径，避免缺项被当成低天赋。
  const trained =
    involved.length > 0 &&
    involved.every(r => score(r.level) && score(r.weapon?.level) && r.talents?.length === 3 && r.talents.every(x => Number.isInteger(x) && x >= 1 && x <= 10));
  const candidates = teams.map(team => {
    let ready = 0,
      levels = 0;
    const members = team.members.map(role => {
      const player = owned.get(role.name);

      if (player) {
        ready++;
        const level = score(player.level),
          weapon = score(player.weapon?.level);

        levels += trained && player.talents ? Math.min(level, weapon) * 100 + Math.max(...player.talents) * 1000 : level + weapon;
      }

      return { ...role, owned: !!player, level: player?.level, weaponLevel: player?.weapon?.level, talents: player?.talents };
    });

    return { ...team, members, ready, levels, trained };
  });

  return { candidates, trained };
}
export type Lane = 'up' | 'mid' | 'down';
export function laneTeams(teams: Team[], lane: Lane, roster?: PlayerRole[]) {
  const { candidates } = evaluateTeams(
    teams.filter(t => (t[lane] ?? 0) > 0),
    roster
  );

  return candidates
    .map(t => {
      const count = t[lane] ?? 0;
      const score = t.trained && t.ready === 4 ? t.levels * count : t.levels;

      return { ...t, count, score, total: t.up + (t.mid ?? 0) + t.down };
    })
    .sort((a, b) => b.ready - a.ready || b.score - a.score || b.count - a.count);
}
export function matchTeams(teams: Team[], roster?: PlayerRole[], hard = false) {
  const { candidates, trained } = evaluateTeams(teams, roster);

  type Half = (typeof candidates)[number];
  type Combination = { top: Half; middle?: Half; bottom: Half; ready: number; levels: number; popularity: number };
  const selected: Combination[] = [];
  const overlap = candidates.map(a => new Set(candidates.filter(b => a.members.some(r => b.members.some(s => r.name === s.name)))));
  const conflicts = new Map(candidates.map((row, i) => [row, overlap[i]]));
  const order = (a: Pick<Combination, 'ready' | 'levels' | 'popularity'>, b: Pick<Combination, 'ready' | 'levels' | 'popularity'>) => b.ready - a.ready || b.levels - a.levels || b.popularity - a.popularity;
  // 固定前两路后，第三路按持有、练度、该路样本次数排序，首个无冲突队伍即为最优。
  const bottoms = candidates.filter(t => t.down).sort((a, b) => b.ready - a.ready || b.levels - a.levels || b.down - a.down);
  const weightedBottoms = trained
    ? [...bottoms].sort((a, b) => b.ready - a.ready || (a.ready === 4 ? b.levels * b.down - a.levels * a.down : b.levels - a.levels) || b.down - a.down)
    : bottoms;
  const middles = hard ? candidates.filter(t => t.mid) : [undefined];

  for (let n = 0; n < 4; n++) {
    let best: Combination | undefined;

    for (const top of candidates) {
      if (!top.up || selected.some(p => p.top === top)) {
        continue;
      }
      for (const middle of middles) {
        if (middle && (conflicts.get(top)?.has(middle) || selected.some(p => p.middle === middle))) {
          continue;
        }
        const fullPrefix = trained && top.ready === 4 && (!middle || middle.ready === 4);
        const bottom = (fullPrefix ? weightedBottoms : bottoms).find(
          b => !conflicts.get(top)?.has(b) &&
            (!middle || !conflicts.get(middle)?.has(b)) &&
            !selected.some(p => p.bottom === b || (p.top === b && p.bottom === top))
        );

        if (!bottom) {
          continue;
        }
        const choice = {
          top,
          middle,
          bottom,
          ready: top.ready + (middle?.ready ?? 0) + bottom.ready,
          levels:
            fullPrefix && bottom.ready === 4
              ? top.levels * top.up + (middle ? middle.levels * (middle.mid ?? 0) : 0) + bottom.levels * bottom.down
              : top.levels + (middle?.levels ?? 0) + bottom.levels,
          popularity: top.up * (middle?.mid ?? 1) * bottom.down
        };

        if (!best || order(choice, best) < 0) {
          best = choice;
        }
      }
    }
    if (!best) {
      break;
    }
    selected.push(best);
  }

  return selected;
}
