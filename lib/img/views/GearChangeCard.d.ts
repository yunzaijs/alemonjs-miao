import React from 'react';
import type { simulateGear } from '@src/model/miao/gearChange.js';
type Data = Exclude<ReturnType<typeof simulateGear>, string> & {
    uid: string;
    faceImg?: string;
};
export default function GearChangeCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
