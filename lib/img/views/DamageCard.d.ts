import React from 'react';
import type { DamageInspection, VersionComparison } from './../../model/miao/damageIndex.js';
import type { DamageReport } from './../../model/miao/damage.js';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export default function DamageCard({ data: { uid, avatar: a, report: d, snapshot, inspection: detail, comparison, aidView } }: {
    data: {
        uid: string;
        aidView?: boolean;
        snapshot?: string;
        inspection?: DamageInspection;
        comparison?: VersionComparison;
        avatar: ProfileAvatar;
        report: DamageReport;
    };
}): React.JSX.Element;
