type Info = {
    contents?: {
        text: string;
    }[];
    rpg_new_tmp_content?: {
        modules?: {
            name: string;
            components?: {
                data: string;
            }[];
        }[];
    };
};
export declare function storySections(info: Info): {
    title: string;
    text: string;
}[];
export declare function storyBody(channel: 18 | 25, id: number, query: string, local?: boolean): Promise<string>;
export {};
