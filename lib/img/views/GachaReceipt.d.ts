import React from 'react';
import type { ImportRow } from './../../model/miao/gachaLog.js';
type Data = {
    game: 'gs' | 'sr';
    uid: string;
    rows: ImportRow[];
    archive: boolean;
};
export default function GachaReceipt({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
