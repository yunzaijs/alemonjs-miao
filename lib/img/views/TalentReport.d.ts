import React from 'react';
import type { talentReport } from './../../model/miao/talents.js';
export default function TalentReport({ data: d }: {
    data: ReturnType<typeof talentReport> & {
        day: string;
        own?: boolean;
        at?: string;
    };
}): React.JSX.Element;
