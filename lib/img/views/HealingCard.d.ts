import React from 'react';
import type { HealingReport } from './../../model/miao/healing.js';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export default function HealingCard({ data: { uid, avatar: a, report: r } }: {
    data: {
        uid: string;
        avatar: ProfileAvatar;
        report: HealingReport;
    };
}): React.JSX.Element;
