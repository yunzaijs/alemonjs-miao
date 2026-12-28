import React from 'react';
import type { ProfileData } from '@src/model/miao/enka.js';
interface Props {
    data: ProfileData & {
        game: string;
        servName?: string;
    };
}
export default function ProfileListCard({ data: d }: Props): React.JSX.Element;
export {};
