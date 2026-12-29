import React from 'react';
import type { GachaAnalysis } from './../../model/miao/gachaLog.js';
export interface GachaStatCardData {
    uid: string;
    notice?: string;
    game: string;
    analyses: GachaAnalysis[];
    totalCount: number;
    totalFive: number;
    totalFour: number;
}
export default function GachaStatCard({ data: d }: {
    data: GachaStatCardData;
}): React.JSX.Element;
