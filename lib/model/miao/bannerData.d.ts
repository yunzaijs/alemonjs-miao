type Event = {
    banner?: string;
    name?: string;
    from: string;
    to: string;
    type: number;
    version: string;
    upOrangeList: number[];
    upPurpleList: number[];
};
type Item = {
    name: string;
    id: number;
    rarity: number;
};
export type BannerRecord = {
    banner?: string;
    title?: string;
    version: string;
    start: string;
};
type History = {
    name: string;
    rarity: number;
    records: BannerRecord[];
};
export declare function bannerHistory(events: Event[], items: Item[], weapon: boolean, now?: number): {
    list: History[];
    source: string;
    through: string;
};
export declare function getBannerHistory(weapon: boolean): Promise<{
    list: History[];
    source: string;
    through: string;
} | null>;
export {};
