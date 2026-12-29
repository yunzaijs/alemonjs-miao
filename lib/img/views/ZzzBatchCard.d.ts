import React from 'react';
import type { BatchRows } from '@src/model/miao/zzzBatch';
type Data = {
    rows: BatchRows;
    uid: string;
    isPublic: boolean;
    force: boolean;
};
export default function ZzzBatchCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
