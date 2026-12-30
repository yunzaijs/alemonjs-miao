import type { Scope } from './profileBackup';
type Context = Scope & {
    name?: string;
    GuildId?: string;
    ChannelId?: string;
    Target?: {
        BotId?: string;
    };
};
export declare function issueConfirmation(e: Context, purpose: string, value: string, bytes?: number): Promise<string>;
export declare function consumeConfirmation(e: Context, purpose: string, code: string): Promise<string | null>;
export {};
