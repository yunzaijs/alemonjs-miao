import React from 'react';
import type { HistoryView } from '@src/model/miao/poolHistory';
export default function PoolHistoryCard({ data: d, faces }: {
    data: HistoryView;
    faces?: Record<string, string | undefined>;
}): React.JSX.Element;
