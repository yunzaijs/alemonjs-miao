import React from 'react';
export interface AbyssStatItem {
    name: string;
    element: string;
    rarity: number;
    faceImg?: string;
    holdRate?: number;
    avgCons?: number;
}
export interface AbyssStatCardData {
    subject?: string;
    title: string;
    version: string;
    update: string;
    list: AbyssStatItem[];
    caption?: string;
    average?: boolean;
}
export default function AbyssStatCard({ data: d }: {
    data: AbyssStatCardData;
}): React.JSX.Element;
