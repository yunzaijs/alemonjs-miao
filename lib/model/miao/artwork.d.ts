type Row = {
    setName?: string;
    pos?: number;
    name?: string;
    id?: string | number;
    icon?: string;
    full_name_mi18n?: string;
    name_mi18n?: string;
    full?: string;
};
export declare function getArtworkLoader(mhy: object): (items: Row[], kind?: string) => Promise<void>;
export {};
