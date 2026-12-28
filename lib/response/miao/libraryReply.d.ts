import { useMessage } from 'alemonjs';
export declare function libraryReply(event: Parameters<typeof useMessage>[0], image: Promise<Buffer | boolean> | false, buttons: [string, string][], fallback: string): Promise<any>;
