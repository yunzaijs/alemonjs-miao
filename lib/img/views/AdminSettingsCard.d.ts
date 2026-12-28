import React from 'react';
import type { RankConfig } from '@src/model/miao/profileRank';
export interface AdminSettingsData {
    type: string;
    rank?: RankConfig;
    inGroup?: boolean;
}
export declare function settingsGroups({ type, rank, inGroup }: AdminSettingsData): {
    key: string;
    title: string;
    note: string;
    items: string[][];
}[];
export default function AdminSettingsCard({ data }: {
    data: AdminSettingsData;
}): React.JSX.Element;
