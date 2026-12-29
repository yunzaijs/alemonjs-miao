import React from 'react';
import type { DamageInspection, VersionComparison } from '@src/model/miao/damageIndex';
import type { DamageReport } from '@src/model/miao/damage';
import type { ProfileAvatar } from '@src/model/miao/enka';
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
