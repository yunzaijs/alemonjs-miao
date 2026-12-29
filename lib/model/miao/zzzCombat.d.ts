import type { Panel } from './zzzPanel';
export declare function setEffects(panel: Panel): {
    info: string;
    attack: number;
    crit: number;
    cd: number;
    boost: (title: string) => 0 | 0.4 | 0.2;
} | null;
export declare function miyabiBuffs(panel: Panel): {
    info: string;
    crit: number;
    forHit(title: string, label: string): {
        boost: number;
        extra: number;
        ignore: number;
        resist: number;
    };
} | null;
