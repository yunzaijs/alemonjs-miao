export type Greeting = {
    name: string;
    date: string;
    post: string;
    url: string;
};
type Publication = {
    post?: {
        uid?: string;
        subject?: string;
        post_id?: string;
        game_id?: number;
        created_at?: number;
    };
    image_list?: {
        url: string;
        width: number;
        height: number;
        is_deleted?: boolean;
    }[];
};
export declare function parseGreeting({ post, image_list: images }: Publication): Greeting | undefined;
export declare function greetingPage(offset?: string): Promise<{
    rows: Greeting[];
    next: string;
    oldest: number;
}>;
export {};
