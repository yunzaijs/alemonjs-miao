import React from 'react';
import type { BackupReport } from '@src/model/miao/profileBackup';
export default function BackupCard({ data: d }: {
    data: BackupReport & {
        rows: (BackupReport['rows'][number] & {
            faceImg?: string;
        })[];
    };
}): React.JSX.Element;
