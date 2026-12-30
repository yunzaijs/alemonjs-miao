import { type Sheet } from './../../img/views/GuideSheet.js';
import { sendRows } from './libraryReply';
export declare function guideReply(event: Parameters<typeof sendRows>[0], data: Sheet, rows: Parameters<typeof sendRows>[2]): Promise<any>;
