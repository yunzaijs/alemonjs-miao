import React from 'react';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export interface GroupTopData {
    game: string;
    uid: string;
    avatar: ProfileAvatar;
    rank: number;
    submitted?: number;
    type: string;
}
interface Props {
    data: GroupTopData;
}
export default function GroupTopCard({ data }: Props): React.JSX.Element;
export {};
