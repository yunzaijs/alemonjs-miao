import React from 'react';
import type { RankEntry } from './../../model/miao/profileRank.js';
export interface RankListData {
    game: string;
    charName: string;
    faceImg?: string;
    charElement?: string;
    type: string;
    entries: RankEntry[];
    submitted?: boolean;
}
interface Props {
    data: RankListData;
}
export default function RankListCard({ data: d }: Props): React.JSX.Element;
export {};
