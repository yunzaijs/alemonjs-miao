import React from 'react';
import type { ProfileData } from './../../model/miao/enka.js';
interface Props {
    data: ProfileData & {
        game: string;
        servName?: string;
    };
}
export default function ProfileListCard({ data: d }: Props): React.JSX.Element;
export {};
