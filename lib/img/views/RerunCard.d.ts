import React from 'react';
import { type RerunData } from '@src/model/miao/rerun';
export default function RerunCard({ data: d, faces }: {
    data: RerunData;
    faces: (string | undefined)[];
}): React.JSX.Element;
