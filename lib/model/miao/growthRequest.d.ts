export declare function growthRequest(text: string): string | {
    kind: "weapon";
    text: string;
    name?: undefined;
    onlySkills?: undefined;
    explicit?: undefined;
    levelOnly?: undefined;
    args?: undefined;
} | {
    kind: "role";
    name: string;
    onlySkills: boolean;
    explicit: boolean;
    levelOnly: boolean;
    args: string;
    text?: undefined;
};
