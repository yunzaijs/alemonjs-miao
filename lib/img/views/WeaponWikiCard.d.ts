import React from 'react';
export interface WeaponWikiData {
    game?: string;
    name: string;
    rarity?: number;
    weaponType: string;
}
export default function WeaponWikiCard({ data: d }: {
    data: WeaponWikiData;
}): React.JSX.Element;
