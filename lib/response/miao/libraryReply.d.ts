import { useMessage } from 'alemonjs';
export declare function libraryReply(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, buttons: [string, string][], fallback: string): Promise<any>;
export declare function missingUidReply(event: Parameters<typeof useMessage>[0], game: 'gs' | 'sr', context: 'profile' | 'backup' | 'gacha' | 'rank'): Promise<any>;
export declare function sendRows(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, rows: [string, string][][], fallback: string): Promise<any>;
