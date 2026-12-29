import React from 'react';
import type { PullReport } from './../../model/miao/pullReport.js';
export default function PullReportCard({ data: d }: {
    data: PullReport & {
        uid: string;
        notice?: string;
    };
}): React.JSX.Element;
