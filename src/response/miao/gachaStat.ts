import { gachaReply } from './gachaReply.js';
import type { MiaoEvent } from '../mw.js';
export default (e: MiaoEvent) => gachaReply(e, false);
