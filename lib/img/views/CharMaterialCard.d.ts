import React from 'react';
import type { GsCharacterData } from './../../model/miao/gsData.js';
export interface CharMaterialData {
    name: string;
    abbr: string;
    element: string;
    rarity: number;
    weaponType: string;
    faceImg?: string;
    materialIcons?: Record<string, string>;
    gsData?: GsCharacterData;
}
export default function CharMaterialCard({ data: d }: {
    data: CharMaterialData;
}): React.JSX.Element;
