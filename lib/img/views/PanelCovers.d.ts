import React from 'react';
import type { covers } from './../../model/miao/panelCover.js';
export default function PanelCovers({ data: d }: {
    data: {
        manage?: boolean;
        game: string;
        name: string;
        items: Awaited<ReturnType<typeof covers>>;
    };
}): React.JSX.Element;
