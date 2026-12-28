export declare const domains: {
    name: string;
    sets: string[];
    aliases: string[];
}[];
export declare function findDomain(keyword: string, explicit?: boolean): {
    name: string;
    sets: string[];
    aliases: string[];
} | undefined;
export declare function domainList(text: string): {
    page: number;
    pages: number;
    items: {
        name: string;
        sets: string[];
        aliases: string[];
    }[];
};
