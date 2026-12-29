import React from 'react';
import type { GsCharacterData } from './../../model/miao/gsData.js';
export interface CharWikiData {
    name: string;
    abbr: string;
    element: string;
    rarity: number;
    weaponType: string;
    faceImg?: string;
    gsData?: GsCharacterData;
    /** wiki / talent / cons */
    mode: 'wiki' | 'talent' | 'cons';
}
export default function CharWikiCard({ data: d }: {
    data: CharWikiData;
}): React.JSX.Element;
