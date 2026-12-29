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
    rows: stage.rows.map(r => ({ ...r, title: r.challenge ? '圣牌挑战 ' + (r.act === 4 ? 'Ⅰ' : r.act === 7 ? 'Ⅱ' : r.act) : '第 ' + r.act + ' 幕' }))
  };
}
export type TheaterStage = Exclude<ReturnType<typeof theaterStage>, string>;
