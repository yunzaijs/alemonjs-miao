import type { Transfer } from './../../model/miao/materialMirrors.js';
import { EventsEnum, Format } from 'alemonjs';
export declare function materialBubble(text: string, stage: 'denied' | 'menu' | 'progress' | 'result', action?: string, arg?: string, failed?: boolean): Format;
export declare function transferText({ host, bytes, rate }: Transfer): string;
declare const _default: (e: EventsEnum) => Promise<void>;
export default _default;
