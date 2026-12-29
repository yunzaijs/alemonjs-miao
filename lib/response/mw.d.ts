import { EventsEnum } from 'alemonjs';
import { resolveGame } from 'alemonjs-mhy';
export type MiaoEvent = EventsEnum & {
    miao?: {
        game: ReturnType<typeof resolveGame>;
    };
};
/**
 * miao 局部中间件
 * 从 mhy 模块引入 resolveGame，挂载 e.miao 上下文供子路由使用
 */
declare const _default: (e: EventsEnum) => boolean;
export default _default;
