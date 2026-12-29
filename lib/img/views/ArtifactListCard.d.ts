import React from 'react';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export interface ArtifactListData {
    game: string;
    uid: string;
    avatars: ProfileAvatar[];
    source?: string;
    snapshot?: string;
}
interface Props {
    data: ArtifactListData;
}
export default function ArtifactListCard({ data }: Props): React.JSX.Element;
export {};
