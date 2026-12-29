import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare function bowstrings(actor: ProfileAvatar, spec: SkillTable['yukong']): {
    attack: number;
    rate: number;
    cd: number;
} | undefined;
export declare function harmonyEffects(actor: ProfileAvatar, columns: number[][], rank: number): {
    effects: {
        label: string;
        value: string;
    }[];
    targetCd: number;
};
