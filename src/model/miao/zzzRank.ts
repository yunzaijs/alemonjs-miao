import { valid, runBoard, resetBoard, type Scope, type GroupBoard } from './groupBoard';
export { rankRoom, type Standing } from './groupBoard';
export type Board = GroupBoard<Mode>;
export const modes = {
  defense: ['式舆', '得分优先，同分比较评级'],
  assault: ['危局', '星数优先，同星比较得分'],
  hard: ['绝境', '高难关卡得分合计'],
  holo: ['拟境', '星数优先，再比用时、无伤次数'],
  front: ['临界推演', '按结算总分排列'],
  curtain: ['启幕编演', '按本期总分排列'],
  tower1: ['爬塔S1', '按最高层数排列'],
  tower2: ['爬塔S2', '层数优先，再比 MVP 次数'],
  tower3: ['爬塔S3', '依次比较积分、层数、MVP 次数'],
  tower4: ['爬塔S4', '依次比较积分、层数、MVP 次数']
} as const;
export type Mode = keyof typeof modes;
export function modeOf(text: string): Mode | undefined {
  if (text.includes('绝境')) {
    return 'hard';
  }
  if (/危局|强袭/.test(text)) {
    return 'assault';
  }
  if (/拟境|湮灭/.test(text)) {
    return 'holo';
  }
  if (/临界|推演/.test(text)) {
    return 'front';
  }
  if (/启幕|编演/.test(text)) {
    return 'curtain';
  }
  if (/式舆|深渊|防卫/.test(text)) {
    return 'defense';
  }

  return (Object.keys(modes) as Mode[]).find(x => modes[x][0] === text.toUpperCase());
}
type Data = {
  uid: string;
  mode: Mode;
  start: number;
  end: number;
  score?: number;
  rating?: string;
  stars?: number;
  elapsed?: number;
  flawless?: number;
  floor?: number;
  mvp?: number;
};
export type Reader = (id: string, mode: Mode) => Promise<Data | undefined>;

export function points(d: Data) {
  const { score, stars, elapsed, flawless, floor, mvp, mode } = d;
  const entry = (values: number[], label: string, detail = '') => ({ values, label, detail });

  switch (mode) {
    case 'defense': {
      const rating = ['', 'C', 'B', 'A', 'S', 'S+'].indexOf(d.rating ?? '');

      if (valid(score) && score > 0) {
        return entry([score, Math.max(0, rating)], score + ' 分', rating > 0 ? '评级 ' + d.rating : '');
      }
      break;
    }
    case 'assault':
      if (valid(stars) && valid(score) && (score || stars)) {
        return entry([stars, score], stars + ' 星', score + ' 分');
      }
      break;
    case 'holo':
      if (valid(stars) && valid(elapsed) && valid(flawless) && elapsed > 0) {
        return entry([stars, -elapsed, flawless], stars + ' 星', elapsed + ' 秒 · 无伤 ' + flawless + ' 次');
      }
      break;
    case 'tower1':
    case 'tower2':
    case 'tower3':
    case 'tower4':
      if (!valid(floor) || !floor) {
        break;
      }
      if (mode === 'tower1') {
        return entry([floor], floor + ' 层');
      }
      if (!valid(mvp)) {
        break;
      }
      if (mode === 'tower2') {
        return entry([floor, mvp], floor + ' 层', 'MVP ' + mvp + ' 次');
      }
      if (valid(score)) {
        return entry([score, floor, mvp], score + ' 分', floor + ' 层 · MVP ' + mvp + ' 次');
      }
      break;
    default:
      if (valid(score) && score > 0) {
        return entry([score], score + ' 分');
      }
  }
}
export function zzzBoard(e: Scope, mode: Mode, action: string, read: Reader): Promise<Board | string> {
  return runBoard(e, mode, action, read, points, 'zzz');
}
export function resetZzzRank(e: Scope) {
  return resetBoard(e, 'zzz', modes);
}
