import React from 'react';
import type { MaterialGap, TrainingPlan } from './../../model/miao/materialGap.js';
export default function MaterialGapCard({ name, face, full, data, plan }: {
    plan?: TrainingPlan;
    name: string;
    face?: string;
    full: boolean;
    data: MaterialGap;
}): React.JSX.Element;
