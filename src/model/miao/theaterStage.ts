import stages from '@src/assets/gs/theaterStages.json';
export function theaterStage(input = '', now = Date.now()) {
  const dates = Object.keys(stages).sort();
  const local = new Date(now + 4 * 3600000);
  const current = local.getUTCFullYear() * 12 + local.getUTCMonth() - (input === '上期' ? 1 : 0);
  const month = !input || ['本期', '上期'].includes(input) ? String(Math.floor(current / 12) * 100 + (current % 12) + 1) : input;
  const index = dates.indexOf(month);

  if (index < 0) {
    return '暂未收录该月份，剧诗舞台范围 ' + dates[0] + ' 至 ' + dates.at(-1) + '。';
  }
  const stage = stages[month as keyof typeof stages];

  return {
    month,
    previous: dates[index - 1],
    next: dates[index + 1],
    difficulty: stage.difficulty,
    eligibility: stage.eligibility,
    rows: stage.rows.map(r => ({ ...r, title: r.challenge ? '圣牌挑战 ' + (r.act === 4 ? 'Ⅰ' : r.act === 7 ? 'Ⅱ' : r.act) : '第 ' + r.act + ' 幕' }))
  };
}
export type TheaterStage = Exclude<ReturnType<typeof theaterStage>, string>;
const elements = ['', '', 'pyro', 'hydro', 'dendro', 'electro', 'cryo', 'anemo', 'geo'];
const names = ['', '', '火', '水', '草', '雷', '冰', '风', '岩'];

export function eligibleActors(stage: TheaterStage, roster: import('@src/img/views/AvatarCard').AvatarInfo[], page = 1) {
  const { elements: allowed, invited, opening, minimum } = stage.eligibility;
  const actors = roster
    .flatMap(a => {
      const element = a.element?.toLowerCase();
      const special = invited.includes(a.id);
      const initial = opening.includes(a.id);

      if (!special && !initial && !allowed.some(i => elements[i] === element || names[i] === element)) {
        return [];
      }

      return [{ ...a, reason: initial ? '开幕' : special ? '特邀' : '元素', ready: a.level >= minimum }];
    })
    .sort((a, b) => Number(b.ready) - Number(a.ready) || b.level - a.level);
  const pages = Math.max(1, Math.ceil(actors.length / 15));
  const current = Math.max(1, Math.min(page, pages));

  return {
    month: stage.month,
    minimum,
    allowed: allowed.map(i => names[i]).join(' · '),
    total: actors.length,
    ready: actors.filter(a => a.ready).length,
    page: current,
    pages,
    items: actors.slice((current - 1) * 15, current * 15)
  };
}
