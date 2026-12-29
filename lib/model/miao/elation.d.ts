import type { ProfileAvatar } from './enka';
interface ElationInput {
    record?: {
        value: number;
        targets: number;
    };
    soul?: ReturnType<typeof import('./elationSouls').elationSouls>;
    enemy: number;
    allIgnore: number;
    baseline: {
        rate: number;
        cd: number;
        vulnerable: number;
    };
    resistFactor: number;
    rate: number;
    cd: number;
    vulnerable: number;
    cone?: {
        name: string;
        first: number;
        second: number;
    };
}
export declare function elation(actor: ProfileAvatar, ctx: ElationInput): {
    label: string;
    value: string;
}[] | undefined;
export {};
