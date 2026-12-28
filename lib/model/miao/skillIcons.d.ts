type Module = {
    name: string;
    components?: {
        component_id?: string;
        componentId?: string;
        data: string;
    }[];
};
type Skill = {
    name: string;
    icon?: string;
};
type Group = 'talent' | 'cons';
export declare function skillIcons(modules: Module[]): Record<string, string>;
export declare function fillSkillIcons(game: 'gs' | 'sr', id: number, groups: Record<Group, Skill[]>, prepare: (items: Skill[]) => Promise<void>): Promise<void>;
export {};
