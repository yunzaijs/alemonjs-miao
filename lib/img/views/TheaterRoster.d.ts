import React from 'react';
import type { eligibleActors } from './../../model/miao/theaterStage.js';
export default function TheaterRoster({ data: d }: {
    data: ReturnType<typeof eligibleActors>;
}): React.JSX.Element;
