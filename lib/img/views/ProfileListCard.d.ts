import React from 'react';
import type { ProfileData } from './../../model/miao/enka.js';
interface Props {
    data: ProfileData & {
        game: string;
        source?: string;
        servName?: string;
        reload?: boolean;
    };
}
export default function ProfileListCard({ data: d }: Props): React.JSX.Element;
export {};
