import React from 'react';
import type { Rotation } from './../../model/miao/rotation.js';
export type Data = {
    faces: Record<string, string | undefined>;
    game: 'gs' | 'sr';
    uid: string;
    records: Rotation[];
    title: string;
    list: boolean;
    meta: string;
};
export default function RotationCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
