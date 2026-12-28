import React from 'react';
type FrameProps = {
    game: 'hyg';
    title: string;
    caption: string;
    children: React.ReactNode;
};
export declare const planetGuide: {
    title: string;
    note: string;
    items: string[][];
}[];
export default function PlanetReport({ data: { title, lines, Frame } }: {
    data: {
        title: string;
        lines: string[];
        Frame?: React.ComponentType<FrameProps>;
    };
}): React.JSX.Element;
export {};
