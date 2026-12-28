import { EventsEnum } from 'alemonjs';
import { resolveGame } from 'alemonjs-mhy';
export type MiaoEvent = EventsEnum & {
    miao?: {
        game: ReturnType<typeof resolveGame>;
    };
    MessageImages?: string[];
};
declare const _default: (e: EventsEnum) => boolean;
export default _default;
