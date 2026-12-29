import React from 'react';
import type { BannerRecord } from './../../model/miao/bannerData.js';
interface Entry {
    name: string;
    rarity: number;
    faceImg?: string;
    records: BannerRecord[];
}
export type BannerCardData = {
    poster?: {
        src?: string;
        title?: string;
        version: string;
    };
    title: string;
    source: string;
    through: string;
    page: string;
    total: number;
    single?: Entry;
    list: Entry[];
};
export default function BannerCard({ data: d }: {
    data: BannerCardData;
}): React.JSX.Element;
export {};
