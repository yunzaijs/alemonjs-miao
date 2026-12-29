import React from 'react';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export interface ProfileDetailData {
    game: string;
    uid: string;
    avatar: ProfileAvatar;
    scene?: string;
    source?: string;
    snapshot?: string;
}
interface Props {
    data: ProfileDetailData;
}
export default function ProfileDetailCard({ data: { avatar: a, game, uid, snapshot, scene, source } }: Props): React.JSX.Element;
export {};
