import React from 'react';
import type { BackupReport } from './../../model/miao/profileBackup.js';
export default function BackupCard({ data: d }: {
    data: BackupReport & {
        rows: (BackupReport['rows'][number] & {
            faceImg?: string;
        })[];
    };
}): React.JSX.Element;
