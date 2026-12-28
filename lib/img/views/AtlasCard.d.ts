import React from 'react';
import type { GsCharacterData } from '@src/model/miao/gsData.js';
import type { SrCharacterData } from '@src/model/miao/srData.js';
export interface AtlasCardData {
    name: string;
    game: 'gs' | 'sr';
    gameLabel: string;
    section?: '星魂' | '行迹' | '培养材料';
    element?: string;
    rarity?: number;
    weaponType?: string;
    faceImg?: string;
    srData?: SrCharacterData;
    gsData?: GsCharacterData;
    elementIcon?: string;
    pathIcon?: string;
    starIcon?: string;
}
export default function AtlasCard({ data: d }: {
    data: AtlasCardData;
}): React.JSX.Element;
export declare function Lore({ title, items }: {
    title: string;
    items: {
        name: string;
        desc: string[];
        icon?: string;
        label?: string;
        tableNames?: string[];
    }[];
}): React.JSX.Element | null;
