import React from 'react';
import type { GsCharacterData } from './../../model/miao/gsData.js';
import type { SrCharacterData } from './../../model/miao/srData.js';
export interface AtlasCardData {
    name: string;
    game: 'gs' | 'sr';
    materialIcons?: Record<string, string>;
    training?: {
        id: string;
        name: string;
        num: number;
        extra?: number;
        icon?: string;
    }[][];
    section?: '全行迹材料' | '养成材料' | '星魂' | '行迹' | '培养材料';
    element?: string;
    rarity?: number;
    weaponType?: string;
    faceImg?: string;
    /** SR 角色完整数据（从 cvs-plugin JSON 加载） */
    srData?: SrCharacterData;
    /** GS 角色完整数据（从 miao-plugin JSON 加载） */
    gsData?: GsCharacterData;
    /** SR 元素图标 */
    elementIcon?: string;
    /** SR 命途图标 */
    pathIcon?: string;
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
