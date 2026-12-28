import React from 'react';
import type { DamageReport } from '@src/model/miao/damage';
import type { ProfileAvatar } from '@src/model/miao/enka';
export default function DamageCard({ data: { uid, avatar: a, report: d } }: {
    data: {
        uid: string;
        avatar: ProfileAvatar;
        report: DamageReport;
    };
}): React.JSX.Element;
