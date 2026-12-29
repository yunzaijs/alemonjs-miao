import React from 'react';
type Item = {
    name: string;
    num: number;
    at: string;
    auto: boolean;
    characters: {
        name: string;
        rarity: number;
        faceImg?: string;
    }[];
};
type Row = {
    name: string;
    rarity: number;
    faceImg?: string;
    visible: boolean;
    changes: {
        slot: string;
        target: string;
        worn: string;
        hint: string;
    }[];
};
interface Data {
    uid: string;
    title: string;
    meta: string;
    label: string;
    list?: Item[];
    rows?: Row[];
}
export default function GearSnapshotCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
