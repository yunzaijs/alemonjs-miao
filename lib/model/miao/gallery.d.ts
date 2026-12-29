type Art = {
    owner: string;
    id: string;
    bytes: string;
    type: string;
};
export declare function submitArt(key: string, owner: string, url: string): Promise<string>;
export declare function readArt(key: string, pending?: boolean): Promise<Art | undefined>;
export declare function reviewArt(key: string, op: string, owner: string, id: string, master: boolean): Promise<boolean>;
export {};
