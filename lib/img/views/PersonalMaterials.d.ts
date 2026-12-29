import React from 'react';
import type { personalMaterials } from './../../model/miao/personalMaterials.js';
export default function PersonalMaterials({ data: d }: {
    data: ReturnType<typeof personalMaterials> & {
        day: string;
    };
}): React.JSX.Element;
