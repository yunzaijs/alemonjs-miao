import React from 'react';
import type { Inventory } from './../../model/miao/growthInventory.js';
import type { Growth } from './../../model/miao/growth.js';
export default function GrowthCard({ data: d, inventory, face, example, mode, origin }: {
    inventory?: Inventory;
    origin?: {
        personal: boolean;
        notice: string;
    };
    mode?: 'talent' | 'character';
    data: Growth;
    face?: string;
    example: string;
}): React.JSX.Element;
