export declare const sources: readonly [{
    readonly id: 1108;
    readonly name: "桑博";
    readonly label: "五层风化";
    readonly slot: "t";
    readonly layers: 5;
}, {
    readonly id: 1210;
    readonly name: "桂乃芬";
    readonly label: "灼烧";
    readonly slot: "e";
    readonly layers: 1;
}, {
    readonly id: 1103;
    readonly name: "希露瓦";
    readonly label: "触电";
    readonly slot: "e";
    readonly layers: 1;
}, {
    readonly id: 1109;
    readonly name: "虎克";
    readonly label: "灼烧";
    readonly slot: "e";
    readonly layers: 1;
}, {
    readonly id: 1111;
    readonly name: "卢卡";
    readonly label: "裂伤上限";
    readonly slot: "e";
    readonly layers: 1;
}, {
    readonly id: 1218;
    readonly name: "椒丘";
    readonly label: "烬煨";
    readonly slot: "t";
    readonly layers: 1;
}, {
    readonly id: 1307;
    readonly name: "黑天鹅";
    readonly label: "奥迹";
    readonly slot: "t";
    readonly layers: 1;
}];
export declare const dotPattern: string;
export declare function teamParts(text: string): RegExpMatchArray | never[];
export declare function detonationControls(team: string, options: string[]): [string, string][];
