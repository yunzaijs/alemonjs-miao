import React from 'react';
import type { HealingReport } from '@src/model/miao/healing';
import type { ProfileAvatar } from '@src/model/miao/enka';
export default function HealingCard({ data: { uid, avatar: a, report: r } }: {
    data: {
        uid: string;
        avatar: ProfileAvatar;
        report: HealingReport;
    };
}): React.JSX.Element;
