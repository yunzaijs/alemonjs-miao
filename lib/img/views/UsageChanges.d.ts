import React from 'react';
type Data = {
    subject?: string;
    version: string;
    caption: string;
    update: string;
    list: {
        name: string;
        faceImg?: string;
        star: number;
        rate: number;
        previous: number;
        delta: number;
    }[];
};
export default function UsageChanges({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
