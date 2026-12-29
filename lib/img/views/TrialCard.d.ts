import React from 'react';
import type { simulate } from './../../model/miao/trialPull.js';
type TrialData = Exclude<ReturnType<typeof simulate>, string>;
export default function TrialCard({ data: d }: {
    data: TrialData & {
        icons: Record<string, string | undefined>;
    };
}): React.JSX.Element;
export {};
