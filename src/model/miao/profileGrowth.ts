import { gsCaps, talentPhase } from './growth.js';
import type { growthRequest } from './growthRequest.js';
import type { latestGrowthAvatar } from './gearSnapshot.js';
type Request = Extract<ReturnType<typeof growthRequest>, { kind: 'role' }>;
type Saved = Awaited<ReturnType<typeof latestGrowthAvatar>>;
export function profileGrowth(request: Request, saved?: Saved) {
  const fallback = (reason: string) => ({
    args: request.args,
    notice: reason + '，按' + (request.onlySkills ? '天赋' : '') + ' 1 级起算。',
    personal: false,
    skillsOnly: request.onlySkills
  });

  if (request.explicit) {
    return { args: request.args, notice: '按指定等级区间计算，天赋从 1 级起算。', personal: false, skillsOnly: false };
  }
  if (!saved || saved.avatar.name !== request.name) {
    return fallback('无可用私聊面板');
  }
  const { level, ascension, talent } = saved.avatar;
  const boundary = gsCaps.indexOf(level);
  const min = gsCaps.filter(x => x < level).length;
  const phase = ascension ?? (boundary === -1 ? min : -1);
  const current = [talent?.a ?? 0, talent?.e ?? 0, talent?.q ?? 0];

  if (
    !Number.isInteger(level) ||
    level < 1 ||
    level > 90 ||
    !Number.isInteger(phase) ||
    phase < min ||
    phase > min + Number(boundary !== -1) ||
    current.some(n => !Number.isInteger(n) || n < 1 || n > 10 || talentPhase[n - 1] > phase)
  ) {
    return fallback('面板等级、突破或天赋不完整');
  }
  const [target, , ...skills] = request.args.split(' 到 ')[1].split(' ');
  const end = request.onlySkills ? level : Number.parseInt(target);
  const goal = request.levelOnly ? current : skills.map(Number);

  if (
    !Number.isInteger(end) ||
    end < 1 ||
    end > 90 ||
    goal.some(n => !Number.isInteger(n) || n < 1 || n > 10) ||
    (target.endsWith('+') && !gsCaps.includes(end))
  ) {
    return fallback('请核对目标');
  }
  if (end < level || goal.some((n, i) => current[i] > n)) {
    return fallback('已超过所填目标');
  }
  const required = Math.max(phase, ...goal.map(n => talentPhase[n - 1]));
  const to = Math.max(end, gsCaps[required - 1] ?? 1);
  const plus = target.endsWith('+') || gsCaps[required - 1] === to;
  const args = level + (boundary !== -1 && phase > min ? '+' : '') + ' 1 ' + current.join(' ') + ' 到 ' + to + (plus ? '+' : '') + ' 1 ' + goal.join(' ');
  const added = to > end || (required > phase && gsCaps[required - 1] === end && !target.endsWith('+'));

  return { args, personal: true, skillsOnly: request.onlySkills && !added, notice: '展示柜记录 ' + (saved.at ?? '') + (added ? ' · 已补足天赋所需突破' : '') };
}
