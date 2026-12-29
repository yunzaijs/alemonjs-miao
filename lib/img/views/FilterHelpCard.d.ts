import React from 'react';
export declare function filterExamples(rail: boolean): {
    label: string;
    command: string;
    desc: string;
}[];
export default function FilterHelpCard({ rail, examples }: {
    rail: boolean;
    examples: ReturnType<typeof filterExamples>;
}): React.JSX.Element;
