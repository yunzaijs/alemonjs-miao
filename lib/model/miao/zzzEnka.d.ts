import type { Panel, PanelSource } from './zzzPanel';
type Stats = Record<string, number>;
type Stat = {
    PropertyId: number;
    PropertyValue: number;
    PropertyLevel?: number;
};
type Avatar = {
    Name: string;
    ProfessionType: string;
    BaseProps: Stats;
    GrowthProps: Stats;
    PromotionProps: Stats[];
    CoreEnhancementProps: Stats[];
};
type Weapon = {
    ItemName: string;
    MainStat: Stat;
    SecondaryStat: Stat;
};
type Equipment = {
    Items: Record<string, {
        SuitId: number;
        Rarity: number;
    }>;
    Suits: Record<string, {
        Name: string;
        SetBonusProps: Stats;
    }>;
};
type Dict = {
    avatars: Record<string, Avatar>;
    weapons: Record<string, Weapon>;
    equipments: Equipment;
    property: Record<string, {
        Name: string;
        Format: string;
    }>;
    locs: Record<string, Record<string, string>>;
};
type RawAgent = {
    Id: number;
    IsHidden?: boolean;
    Level: number;
    TalentLevel?: number;
    CoreSkillEnhancement?: number;
    PromotionLevel?: number;
    SkillLevelList?: {
        Index?: number;
        Level: number;
    }[];
    Weapon?: {
        Id: number;
        Level: number;
        BreakLevel?: number;
        UpgradeLevel?: number;
    };
    EquippedList?: {
        Slot: number;
        Equipment?: {
            Id: number;
            Level?: number;
            MainPropertyList?: Stat[];
            MainStatList?: Stat[];
            RandomPropertyList?: Stat[];
        };
    }[];
};
type ResponseData = {
    uid?: number | string;
    ttl?: number;
    PlayerInfo?: {
        SocialDetail?: {
            ProfileDetail?: {
                Uid?: number | string;
            };
        };
        ShowcaseDetail?: {
            AvatarList?: RawAgent[];
        };
    };
};
export declare function convertEnka(a: RawAgent, d: Dict): Panel;
export declare function visible(data: ResponseData, uid: string): RawAgent[];
export declare function openShowcase(uid: string): Promise<PanelSource>;
export {};
