import { isStarRailCharacterQuery } from '@src/constants/mihoyo';
import { EventsEnum } from 'alemonjs';
import { resolveGame } from 'alemonjs-mhy';

export type MiaoEvent = EventsEnum & {
  miao?: { game: ReturnType<typeof resolveGame> };
};

/**
 * miao 局部中间件
 * 从 mhy 模块引入 resolveGame，挂载 e.miao 上下文供子路由使用
 */
export default (e: EventsEnum) => {
  const text = e.MessageText ?? '';
  const game = isStarRailCharacterQuery(text) ? 'sr' : resolveGame(text);

  if (!Object.hasOwn(e, 'miao')) {
    Object.defineProperty(e, 'miao', {
      value: { game },
      writable: false,
      configurable: false,
      enumerable: true
    });
  }

  return true;
};
