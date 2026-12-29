import type { ProfileAvatar } from './enka';
import type { SkillTable } from './damage';
export declare function bowstrings(actor: ProfileAvatar, spec: SkillTable['yukong']): {
    attack: number;
    rate: number;
    cd: number;
} | undefined;
export declare function harmonyTargets(id: number): {
    singleSkill: boolean;
    singleUlt: boolean;
    attackUlt: boolean;
};
export declare function harmonyEffects(actor: ProfileAvatar, columns: number[][], rank: number): {
    effects: {
        label: string;
        value: string;
    }[];
    speed: number;
    targetCd: number;
};
