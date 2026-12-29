export declare function theaterStage(input?: string, now?: number): string | {
    month: string;
    previous: string;
    next: string;
    difficulty: number;
    eligibility: {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    } | {
        elements: number[];
        invited: number[];
        opening: number[];
        minimum: number;
    };
    rows: {
        title: string;
        act: number;
        challenge: boolean;
        level: number;
        enemies: string[];
    }[];
};
export type TheaterStage = Exclude<ReturnType<typeof theaterStage>, string>;
export declare function eligibleActors(stage: TheaterStage, roster: import('./../../img/views/AvatarCard.js').AvatarInfo[], page?: number): {
    month: string;
    minimum: number;
    allowed: string;
    total: number;
    ready: number;
    page: number;
    pages: number;
    items: {
        reason: string;
        ready: boolean;
        id: number;
        name: string;
        element: string;
        fetter: number;
        level: number;
        rarity: number;
        actived_constellation_num: number;
        weapon: import("./../../img/views/AvatarCard.js").AvatarWeapon;
        icon: string;
        image: string;
        side_icon?: string;
    }[];
};
