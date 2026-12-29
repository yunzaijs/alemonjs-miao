import React from 'react';
import type { normalizeRoles } from './../../model/miao/lelaerApi.js';
interface Props {
    title: string;
    list: (ReturnType<typeof normalizeRoles>[number] & {
        faceImg?: string;
    })[];
    index: number;
    label: string;
    version: string;
    update: string;
}
export default function ConstellationCard({ data: d }: {
    data: Props;
}): React.JSX.Element;
export {};
