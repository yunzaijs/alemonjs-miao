import React from 'react';
import type { GachaAnalysis } from '@src/model/miao/gachaLog.js';
export interface GachaDetailCardData {
    uid: string;
    game: string;
    analysis: GachaAnalysis;
}
export default function GachaDetailCard({ data: { game, uid, analysis: a } }: {
    data: GachaDetailCardData;
}): React.JSX.Element;
