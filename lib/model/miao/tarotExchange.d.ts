type Card = {
    name: string;
    unlocked: boolean;
    count: number;
};
export type Snapshot = {
    account: string;
    display: string;
    give: string[];
    need: string[];
};
export declare function exchangeScope(platform: string, bot: string, guild: string, channel: string, user: string): {
    key: string;
    actor: string;
    ticket: string;
};
type Scope = ReturnType<typeof exchangeScope>;
export declare function exchangeRecord(scope: Scope, uid: string, label: string, cards: Card[]): Snapshot;
export declare function matchCards(self: Snapshot, others: Snapshot[], offer?: string): {
    display: string;
    give: string[];
    receive: string[];
}[];
export declare function startExchange(scope: Scope): Promise<`${string}-${string}-${string}-${string}-${string}`>;
export declare function leaveExchange({ key, actor, ticket }: Scope): Promise<unknown>;
export declare function registerExchange(scope: Scope, ticket: string, record: Snapshot): Promise<Snapshot[] | null>;
export {};
