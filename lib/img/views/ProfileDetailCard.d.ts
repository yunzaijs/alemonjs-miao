import React from 'react';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
export interface ProfileDetailData {
    game: string;
    uid: string;
    avatar: ProfileAvatar;
}
interface Props {
    data: ProfileDetailData;
}
export default function ProfileDetailCard({ data: { avatar: a, game, uid } }: Props): React.JSX.Element;
export {};
