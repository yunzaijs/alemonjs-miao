import React from 'react';
import type { Growth } from './../../model/miao/growth.js';
export default function GrowthCard({ data: d, face, example, mode, origin }: {
    origin?: {
        personal: boolean;
        notice: string;
    };
    mode?: 'talent' | 'character';
    data: Growth;
    face?: string;
    example: string;
}): React.JSX.Element;
