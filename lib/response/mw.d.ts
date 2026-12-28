import { EventsEnum } from 'alemonjs';
import { resolveGame } from 'alemonjs-mhy';
export type MiaoEvent = EventsEnum & {
    miao?: {
        game: ReturnType<typeof resolveGame>;
    };
};
declare const _default: (e: EventsEnum) => boolean;
export default _default;
