import React from 'react';
import type { compareWeapons } from './../../model/miao/weaponCompare.js';
type Data = Exclude<ReturnType<typeof compareWeapons>, string> & {
    uid: string;
    faceImg?: string;
};
export default function WeaponCompareCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
