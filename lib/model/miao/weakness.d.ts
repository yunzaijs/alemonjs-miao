import type { ProfileAvatar } from './enka';
import { type BreakSets } from './srEffects';
export type WeaknessSpec = {
    kind: 'imaginary';
    amp: number[];
    initial: number[];
    step: number[];
} | {
    kind: 'physical';
    amp: number[];
    pockets: number[][];
} | {
    kind: 'ice';
    amp: number[];
    ult: number[];
    passive: number[];
} | {
    kind: 'fire' | 'besotted';
    amp: number[];
};
export declare function healingBreak(actor: ProfileAvatar, soul: number): 0 | 0.2 | 0.4;
export declare function weaknessState(actor: ProfileAvatar, spec: WeaknessSpec, sets: BreakSets, soul: number): {
    sets: {
        cavalry: boolean;
        planar: number | undefined;
        planarName: string | undefined;
    } | undefined;
    ignore: number;
    extra: number;
    base: number;
    critScale: number;
    planar: number;
    total: number;
    measured: number | undefined;
} | undefined;
export declare function weaknessRows(actor: ProfileAvatar, spec: WeaknessSpec, state: NonNullable<ReturnType<typeof weaknessState>>, soul: number, defense: number, resist: number, vulnerability: number, attack?: number, superDefense?: number): {
    targets: number[];
    rows: {
        label: string;
        amounts: number[];
    }[];
    sets: {
        cavalry: boolean;
        planar: number | undefined;
        planarName: string | undefined;
    } | undefined;
    ignore: number;
    extra: number;
    base: number;
    critScale: number;
    planar: number;
    total: number;
    measured: number | undefined;
};
