import React from 'react';
export type Sheet = {
    title: string;
    tag: string;
    meta: string;
    game?: 'gs' | 'sr' | 'common';
    footer: string;
    groups: {
        title: string;
        extra?: string;
        rows: [string, string, string?][];
    }[];
};
export declare function sheetText(sheet: Sheet): string;
export default function GuideSheet({ data }: {
    data: Sheet;
}): React.JSX.Element;
