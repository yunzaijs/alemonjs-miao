import React from 'react';
import type { GachaAnalysis } from './../../model/miao/gachaLog.js';
export interface GachaDetailCardData {
    uid: string;
    notice?: string;
    page?: number;
    pages?: number;
    game: string;
    distribution?: boolean;
    analysis: GachaAnalysis;
}
export default function GachaDetailCard({ data: { game, uid, notice, page, pages, distribution, analysis: a } }: {
    data: GachaDetailCardData;
}): React.JSX.Element;
